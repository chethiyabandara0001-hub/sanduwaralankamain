import {isPlatformBrowser} from '@angular/common';
import {computed, inject, Injectable, PLATFORM_ID, signal} from '@angular/core';
import {FirebaseApp, getApps, initializeApp} from 'firebase/app';
import {
  Auth,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  DocumentData,
  Firestore,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../../firebase-applet-config.json';
import {MATERIALS, MaterialSlug, SITE_IMAGE_SLOTS, SiteImageSlotId} from '../data/catalog';
import {
  buildMaterialEditorSeed,
  generateSupplyUpdateId,
  isKnownMaterialSlug,
  isValidSiteImageSlotId,
  isValidSupplyUpdateScope,
  LiveMaterialView,
  MaterialAvailabilityRecord,
  MaterialAvailabilityStatus,
  PersistedInquiryRecord,
  ResolvedSiteSectionImage,
  resolveLiveCatalogMaterials,
  resolveLiveSiteImages,
  sanitizeAvailabilityNote,
  sanitizePublishedMaterialInput,
  sanitizeSiteSectionImageInput,
  sanitizeSupplyUpdateInput,
  SaveMaterialAvailabilityInput,
  SaveSiteSectionImageInput,
  SiteSectionImageRecord,
  SupplyUpdateInput,
  SupplyUpdateRecord,
  SupplyUpdateScope,
  upgradeLegacyAssetUrl,
} from '../utils/admin';
import {
  generateInquiryReference,
  InquiryStatus,
  QuotationInquiryInput,
  sanitizeInquiryInput,
  SubmittedQuotation,
} from '../utils/inquiry';

export type {PersistedInquiryRecord} from '../utils/admin';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

const BOOTSTRAP_ADMIN_EMAIL = 'chethiyabandara0001@gmail.com';

@Injectable({
  providedIn: 'root',
})
export class FirebaseClient {
  private readonly platformId = inject(PLATFORM_ID);

  private app: FirebaseApp | null = null;
  private db: Firestore | null = null;
  private auth: Auth | null = null;

  readonly user = signal<User | null>(null);
  readonly authReady = signal<boolean>(false);
  readonly isAdminDoc = signal<boolean>(false);

  /**
   * Real-time Firestore-backed public signals.
   * Populated exclusively from admin-published documents in Firestore.
   */
  readonly publishedMaterials = signal<Partial<Record<MaterialSlug, MaterialAvailabilityRecord>>>(
    {},
  );
  readonly publishedUpdates = signal<SupplyUpdateRecord[]>([]);
  readonly siteImages = signal<Partial<Record<SiteImageSlotId, SiteSectionImageRecord>>>({});
  readonly publicSyncReady = signal<boolean>(false);

  /**
   * Live catalog materials resolved directly from Firestore published documents
   * (with graceful fallback to initial catalog before any Firestore items are published).
   */
  readonly liveCatalogMaterials = computed<LiveMaterialView[]>(() =>
    resolveLiveCatalogMaterials(this.publishedMaterials()),
  );

  /**
   * Live page & section images resolved directly from Firestore `/siteImages/{slotId}`
   * (with fallback to default asset for any slot not yet customized).
   */
  readonly liveSiteImages = computed<Record<SiteImageSlotId, ResolvedSiteSectionImage>>(() =>
    resolveLiveSiteImages(this.siteImages()),
  );

  readonly isAdmin = computed(() => {
    const current = this.user();
    if (!current || !current.emailVerified) {
      return false;
    }
    return current.email === BOOTSTRAP_ADMIN_EMAIL || this.isAdminDoc();
  });

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.initBrowserFirebase();
    } else {
      this.authReady.set(true);
    }
  }

  private initBrowserFirebase(): void {
    this.app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    this.db = getFirestore(this.app, firebaseConfig.firestoreDatabaseId);
    this.auth = getAuth(this.app);

    onAuthStateChanged(this.auth, (firebaseUser) => {
      this.user.set(firebaseUser);
      this.authReady.set(true);
      if (firebaseUser && firebaseUser.emailVerified) {
        void this.checkAdminRegistry(firebaseUser.uid);
      } else {
        this.isAdminDoc.set(false);
      }
    });

    this.startPublicStorefrontListeners();
    void this.testConnection();
  }

  private startPublicStorefrontListeners(): void {
    if (!this.db) {
      return;
    }

    const publishedMaterialsQuery = query(
      collection(this.db, 'materialAvailability'),
      where('published', '==', true),
      limit(30),
    );
    onSnapshot(
      publishedMaterialsQuery,
      (snapshot) => {
        const next: Partial<Record<MaterialSlug, MaterialAvailabilityRecord>> = {};
        for (const docSnap of snapshot.docs) {
          const parsed = this.parseMaterialDoc(docSnap.id, docSnap.data());
          if (parsed && parsed.published) {
            next[parsed.materialSlug] = parsed;
          }
        }
        this.publishedMaterials.set(next);
        this.publicSyncReady.set(true);
      },
      (error) => {
        this.logFirestoreError(error, OperationType.LIST, 'materialAvailability');
        this.publicSyncReady.set(true);
      },
    );

    const publishedUpdatesQuery = query(
      collection(this.db, 'supplyUpdates'),
      where('published', '==', true),
      limit(25),
    );
    onSnapshot(
      publishedUpdatesQuery,
      (snapshot) => {
        const records = snapshot.docs
          .map((docSnap) => this.parseSupplyUpdateDoc(docSnap.id, docSnap.data()))
          .filter((item) => item.published)
          .sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso));
        this.publishedUpdates.set(records);
      },
      (error) => {
        this.logFirestoreError(error, OperationType.LIST, 'supplyUpdates');
      },
    );

    const siteImagesQuery = query(collection(this.db, 'siteImages'), limit(40));
    onSnapshot(
      siteImagesQuery,
      (snapshot) => {
        const next: Partial<Record<SiteImageSlotId, SiteSectionImageRecord>> = {};
        for (const docSnap of snapshot.docs) {
          const parsed = this.parseSiteImageDoc(docSnap.id, docSnap.data());
          if (parsed) {
            next[parsed.slotId] = parsed;
          }
        }
        this.siteImages.set(next);
      },
      (error) => {
        this.logFirestoreError(error, OperationType.LIST, 'siteImages');
      },
    );
  }

  private async testConnection(): Promise<void> {
    if (!this.db) {
      return;
    }
    try {
      await getDocFromServer(doc(this.db, 'test', 'connection'));
    } catch (error) {
      if (error instanceof Error && error.message.includes('the client is offline')) {
        console.error('Please check your Firebase configuration.');
      }
    }
  }

  private async checkAdminRegistry(uid: string): Promise<void> {
    if (!this.db) {
      return;
    }
    try {
      const snap = await getDoc(doc(this.db, 'admins', uid));
      this.isAdminDoc.set(snap.exists());
    } catch {
      this.isAdminDoc.set(false);
    }
  }

  private buildErrorInfo(
    error: unknown,
    operationType: OperationType,
    path: string | null,
  ): FirestoreErrorInfo {
    const currentUser = this.auth?.currentUser ?? null;
    return {
      error: error instanceof Error ? error.message : String(error),
      authInfo: {
        userId: currentUser?.uid,
        email: currentUser?.email,
        emailVerified: currentUser?.emailVerified,
        isAnonymous: currentUser?.isAnonymous,
        tenantId: currentUser?.tenantId,
        providerInfo:
          currentUser?.providerData?.map((provider) => ({
            providerId: provider.providerId,
            email: provider.email,
          })) ?? [],
      },
      operationType,
      path,
    };
  }

  private logFirestoreError(
    error: unknown,
    operationType: OperationType,
    path: string | null,
  ): FirestoreErrorInfo {
    const errInfo = this.buildErrorInfo(error, operationType, path);
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    return errInfo;
  }

  private handleFirestoreError(
    error: unknown,
    operationType: OperationType,
    path: string | null,
  ): never {
    const errInfo = this.logFirestoreError(error, operationType, path);
    throw new Error(JSON.stringify(errInfo));
  }

  private parseInquiryDoc(id: string, data: DocumentData): PersistedInquiryRecord {
    const createdAtRaw = data['createdAt'];
    const createdAtIso =
      createdAtRaw instanceof Timestamp
        ? createdAtRaw.toDate().toISOString()
        : new Date().toISOString();

    return {
      id,
      reference: String(data['reference'] ?? id),
      fullName: String(data['fullName'] ?? ''),
      companyName: String(data['companyName'] ?? ''),
      email: String(data['email'] ?? ''),
      phone: String(data['phone'] ?? ''),
      materials: Array.isArray(data['materials']) ? (data['materials'] as MaterialSlug[]) : [],
      quantityNotes: String(data['quantityNotes'] ?? ''),
      message: String(data['message'] ?? ''),
      status: (data['status'] as InquiryStatus) ?? 'new',
      submittedByUid: String(data['submittedByUid'] ?? ''),
      createdAtIso,
    };
  }

  private parseMaterialDoc(id: string, data: DocumentData): MaterialAvailabilityRecord | null {
    if (!isKnownMaterialSlug(id)) {
      return null;
    }
    const seed = buildMaterialEditorSeed(id);
    const availabilityRaw = String(data['availability'] ?? '');
    const availability: MaterialAvailabilityStatus =
      availabilityRaw === 'available' ||
      availabilityRaw === 'seasonal-limited' ||
      availabilityRaw === 'by-quotation'
        ? availabilityRaw
        : seed.availability;
    const updatedAtRaw = data['updatedAt'];
    const updatedAtIso =
      updatedAtRaw instanceof Timestamp ? updatedAtRaw.toDate().toISOString() : null;

    const rawApplications = Array.isArray(data['applications'])
      ? data['applications'].map((item) => String(item ?? '').trim()).filter(Boolean)
      : [];

    return {
      materialSlug: id,
      index: String(data['index'] ?? '').trim() || seed.index,
      name: String(data['name'] ?? '').trim() || seed.name,
      availability,
      note: sanitizeAvailabilityNote(String(data['note'] ?? seed.note)),
      shortDescription: String(data['shortDescription'] ?? '').trim() || seed.shortDescription,
      fullDescription: String(data['fullDescription'] ?? '').trim() || seed.fullDescription,
      applications: rawApplications.length > 0 ? rawApplications : seed.applications,
      imageUrl: upgradeLegacyAssetUrl(String(data['imageUrl'] ?? '').trim() || seed.imageUrl),
      imageAlt: String(data['imageAlt'] ?? '').trim() || seed.imageAlt,
      published: data['published'] === true,
      updatedAtIso,
    };
  }

  private parseSupplyUpdateDoc(id: string, data: DocumentData): SupplyUpdateRecord {
    const scopeRaw = String(data['materialSlug'] ?? 'all');
    const materialSlug: SupplyUpdateScope = isValidSupplyUpdateScope(scopeRaw) ? scopeRaw : 'all';
    const createdAtRaw = data['createdAt'];
    const updatedAtRaw = data['updatedAt'];
    const createdAtIso =
      createdAtRaw instanceof Timestamp
        ? createdAtRaw.toDate().toISOString()
        : new Date().toISOString();
    const updatedAtIso =
      updatedAtRaw instanceof Timestamp ? updatedAtRaw.toDate().toISOString() : createdAtIso;

    return {
      id,
      title: String(data['title'] ?? ''),
      summary: String(data['summary'] ?? ''),
      materialSlug,
      imageUrl: upgradeLegacyAssetUrl(String(data['imageUrl'] ?? '')),
      imageAlt: String(data['imageAlt'] ?? ''),
      published: data['published'] === true,
      createdAtIso,
      updatedAtIso,
    };
  }

  private parseSiteImageDoc(id: string, data: DocumentData): SiteSectionImageRecord | null {
    if (!isValidSiteImageSlotId(id)) {
      return null;
    }
    const slotDef = SITE_IMAGE_SLOTS.find((slot) => slot.slotId === id) ?? SITE_IMAGE_SLOTS[0];
    const updatedAtRaw = data['updatedAt'];
    const updatedAtIso =
      updatedAtRaw instanceof Timestamp ? updatedAtRaw.toDate().toISOString() : null;

    return {
      slotId: id,
      page: slotDef.page,
      sectionLabel: String(data['sectionLabel'] ?? '').trim() || slotDef.sectionLabel,
      imageUrl: upgradeLegacyAssetUrl(
        String(data['imageUrl'] ?? '').trim() || slotDef.defaultUrl,
      ),
      imageAlt: String(data['imageAlt'] ?? '').trim() || slotDef.defaultAlt,
      kicker: String(data['kicker'] ?? '').trim() || slotDef.defaultKicker,
      title: String(data['title'] ?? '').trim() || slotDef.defaultTitle,
      subtitle: String(data['subtitle'] ?? '').trim() || slotDef.defaultSubtitle,
      ctaLabel: String(data['ctaLabel'] ?? '').trim() || slotDef.defaultCtaLabel,
      badgeText: String(data['badgeText'] ?? '').trim() || slotDef.defaultBadgeText,
      updatedAtIso,
    };
  }

  async signInWithGoogle(): Promise<User | null> {
    if (!this.auth) {
      return null;
    }
    const provider = new GoogleAuthProvider();
    const credential = await signInWithPopup(this.auth, provider);
    return credential.user;
  }

  async signOutUser(): Promise<void> {
    if (!this.auth) {
      return;
    }
    await signOut(this.auth);
    this.isAdminDoc.set(false);
  }

  async submitQuotationInquiry(rawInput: QuotationInquiryInput): Promise<SubmittedQuotation> {
    const sanitized = sanitizeInquiryInput(rawInput);
    const now = new Date();
    const reference = generateInquiryReference(now);
    const currentUser = this.auth?.currentUser ?? null;
    const submittedByUid =
      currentUser && currentUser.emailVerified ? currentUser.uid : '';

    const docPath = `inquiries/${reference}`;
    if (!this.db) {
      throw new Error('Firebase Firestore is only available in browser sessions.');
    }

    try {
      await setDoc(doc(this.db, 'inquiries', reference), {
        reference,
        fullName: sanitized.fullName,
        companyName: sanitized.companyName,
        email: sanitized.email,
        phone: sanitized.phone,
        materials: sanitized.materials,
        quantityNotes: sanitized.quantityNotes,
        message: sanitized.message,
        status: 'new',
        submittedByUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      this.handleFirestoreError(error, OperationType.CREATE, docPath);
    }

    return {
      ...sanitized,
      reference,
      submittedAtIso: now.toISOString(),
      status: 'new',
      persistedToCloud: true,
    };
  }

  subscribeInquiries(
    onData: (records: PersistedInquiryRecord[]) => void,
    onError?: (message: string) => void,
  ): Unsubscribe {
    const currentUser = this.auth?.currentUser ?? null;
    if (!this.db || !currentUser || !currentUser.emailVerified) {
      onData([]);
      return () => undefined;
    }

    const inquiriesRef = collection(this.db, 'inquiries');
    const q = this.isAdmin()
      ? query(inquiriesRef, orderBy('createdAt', 'desc'), limit(150))
      : query(inquiriesRef, where('submittedByUid', '==', currentUser.uid), limit(50));

    return onSnapshot(
      q,
      (snapshot) => {
        const records = snapshot.docs
          .map((docSnap) => this.parseInquiryDoc(docSnap.id, docSnap.data()))
          .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
        onData(records);
      },
      (error) => {
        const info = this.logFirestoreError(error, OperationType.LIST, 'inquiries');
        onError?.(info.error);
      },
    );
  }

  async fetchInquiries(): Promise<PersistedInquiryRecord[]> {
    const currentUser = this.auth?.currentUser ?? null;
    if (!this.db || !currentUser || !currentUser.emailVerified) {
      return [];
    }

    const collectionPath = 'inquiries';
    try {
      const inquiriesRef = collection(this.db, collectionPath);
      const q = this.isAdmin()
        ? query(inquiriesRef, orderBy('createdAt', 'desc'), limit(150))
        : query(inquiriesRef, where('submittedByUid', '==', currentUser.uid), limit(50));

      const snapshot = await getDocs(q);
      return snapshot.docs
        .map((docSnap) => this.parseInquiryDoc(docSnap.id, docSnap.data()))
        .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
    } catch (error) {
      this.handleFirestoreError(error, OperationType.LIST, collectionPath);
    }
  }

  async updateInquiryStatus(inquiryId: string, status: InquiryStatus): Promise<void> {
    if (!this.db || !this.isAdmin()) {
      throw new Error('Administrator access is required to update inquiry status.');
    }

    const docPath = `inquiries/${inquiryId}`;
    try {
      await updateDoc(doc(this.db, 'inquiries', inquiryId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      this.handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  }

  async deleteInquiry(inquiryId: string): Promise<void> {
    if (!this.db || !this.isAdmin()) {
      throw new Error('Administrator access is required to delete inquiries.');
    }

    const docPath = `inquiries/${inquiryId}`;
    try {
      await deleteDoc(doc(this.db, 'inquiries', inquiryId));
    } catch (error) {
      this.handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  }

  subscribeAdminMaterials(
    onData: (records: Partial<Record<MaterialSlug, MaterialAvailabilityRecord>>) => void,
    onError?: (message: string) => void,
  ): Unsubscribe {
    if (!this.db || !this.isAdmin()) {
      onData({});
      return () => undefined;
    }

    return onSnapshot(
      query(collection(this.db, 'materialAvailability'), limit(30)),
      (snapshot) => {
        const map: Partial<Record<MaterialSlug, MaterialAvailabilityRecord>> = {};
        for (const docSnap of snapshot.docs) {
          const parsed = this.parseMaterialDoc(docSnap.id, docSnap.data());
          if (parsed) {
            map[parsed.materialSlug] = parsed;
          }
        }
        onData(map);
      },
      (error) => {
        const info = this.logFirestoreError(error, OperationType.LIST, 'materialAvailability');
        onError?.(info.error);
      },
    );
  }

  async saveMaterialAvailability(
    rawInput: SaveMaterialAvailabilityInput,
  ): Promise<MaterialAvailabilityRecord> {
    if (!this.db || !this.isAdmin()) {
      throw new Error('Administrator access is required to publish material availability.');
    }

    const clean = sanitizePublishedMaterialInput(rawInput);
    const docPath = `materialAvailability/${clean.materialSlug}`;
    try {
      await setDoc(doc(this.db, 'materialAvailability', clean.materialSlug), {
        materialSlug: clean.materialSlug,
        index: clean.index,
        name: clean.name,
        availability: clean.availability,
        note: clean.note,
        shortDescription: clean.shortDescription,
        fullDescription: clean.fullDescription,
        applications: clean.applications,
        imageUrl: clean.imageUrl,
        imageAlt: clean.imageAlt,
        published: clean.published,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      this.handleFirestoreError(error, OperationType.WRITE, docPath);
    }

    return {
      ...clean,
      updatedAtIso: new Date().toISOString(),
    };
  }

  /**
   * Ensures untouched initial default materials exist in Firestore when an admin performs
   * their first add/edit/delete operation so Firestore becomes the complete source of truth.
   */
  async ensureInitialCatalogInFirestore(
    existingMap: Partial<Record<MaterialSlug, MaterialAvailabilityRecord>>,
    excludeSlug?: MaterialSlug,
  ): Promise<void> {
    if (!this.db || !this.isAdmin()) {
      return;
    }
    if (Object.keys(existingMap).length > 0) {
      return;
    }

    for (const material of MATERIALS) {
      if (material.slug === excludeSlug) {
        continue;
      }
      const seed = buildMaterialEditorSeed(material.slug);
      await this.saveMaterialAvailability({
        materialSlug: seed.materialSlug,
        index: seed.index,
        name: seed.name,
        availability: seed.availability,
        note: seed.note,
        shortDescription: seed.shortDescription,
        fullDescription: seed.fullDescription,
        applications: seed.applications,
        imageUrl: seed.imageUrl,
        imageAlt: seed.imageAlt,
        published: true,
      });
    }
  }

  async deleteMaterialAvailability(
    materialSlug: MaterialSlug,
    existingMap: Partial<Record<MaterialSlug, MaterialAvailabilityRecord>>,
  ): Promise<void> {
    if (!this.db || !this.isAdmin()) {
      throw new Error('Administrator access is required to delete catalog materials.');
    }

    // If Firestore had not yet been seeded, seed the remaining initial items first
    await this.ensureInitialCatalogInFirestore(existingMap, materialSlug);

    if (!existingMap[materialSlug]) {
      return;
    }

    const docPath = `materialAvailability/${materialSlug}`;
    try {
      await deleteDoc(doc(this.db, 'materialAvailability', materialSlug));
    } catch (error) {
      this.handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  }

  async publishAllMaterialsToFirestore(
    existingMap: Partial<Record<MaterialSlug, MaterialAvailabilityRecord>>,
  ): Promise<void> {
    if (!this.db || !this.isAdmin()) {
      throw new Error('Administrator access is required to publish catalog items.');
    }

    const slugs = new Set<string>([
      ...MATERIALS.map((m) => m.slug),
      ...Object.keys(existingMap),
    ]);

    for (const slug of slugs) {
      const current = existingMap[slug] ?? buildMaterialEditorSeed(slug);
      await this.saveMaterialAvailability({
        materialSlug: slug,
        index: current.index,
        name: current.name,
        availability: current.availability,
        note: current.note,
        shortDescription: current.shortDescription,
        fullDescription: current.fullDescription,
        applications: current.applications,
        imageUrl: current.imageUrl,
        imageAlt: current.imageAlt,
        published: true,
      });
    }
  }

  subscribeAdminSupplyUpdates(
    onData: (records: SupplyUpdateRecord[]) => void,
    onError?: (message: string) => void,
  ): Unsubscribe {
    if (!this.db || !this.isAdmin()) {
      onData([]);
      return () => undefined;
    }

    return onSnapshot(
      query(collection(this.db, 'supplyUpdates'), limit(50)),
      (snapshot) => {
        const records = snapshot.docs
          .map((docSnap) => this.parseSupplyUpdateDoc(docSnap.id, docSnap.data()))
          .sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso));
        onData(records);
      },
      (error) => {
        const info = this.logFirestoreError(error, OperationType.LIST, 'supplyUpdates');
        onError?.(info.error);
      },
    );
  }

  async createSupplyUpdate(rawInput: SupplyUpdateInput): Promise<SupplyUpdateRecord> {
    if (!this.db || !this.isAdmin()) {
      throw new Error('Administrator access is required to publish supply updates.');
    }

    const clean = sanitizeSupplyUpdateInput(rawInput);
    const id = generateSupplyUpdateId(new Date());
    const docPath = `supplyUpdates/${id}`;
    try {
      await setDoc(doc(this.db, 'supplyUpdates', id), {
        title: clean.title,
        summary: clean.summary,
        materialSlug: clean.materialSlug,
        imageUrl: clean.imageUrl,
        imageAlt: clean.imageAlt,
        published: clean.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      this.handleFirestoreError(error, OperationType.CREATE, docPath);
    }

    const nowIso = new Date().toISOString();
    return {
      id,
      ...clean,
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
    };
  }

  async updateSupplyUpdate(id: string, rawInput: SupplyUpdateInput): Promise<void> {
    if (!this.db || !this.isAdmin()) {
      throw new Error('Administrator access is required to update supply updates.');
    }

    const clean = sanitizeSupplyUpdateInput(rawInput);
    const docPath = `supplyUpdates/${id}`;
    try {
      await updateDoc(doc(this.db, 'supplyUpdates', id), {
        title: clean.title,
        summary: clean.summary,
        materialSlug: clean.materialSlug,
        imageUrl: clean.imageUrl,
        imageAlt: clean.imageAlt,
        published: clean.published,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      this.handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  }

  async deleteSupplyUpdate(id: string): Promise<void> {
    if (!this.db || !this.isAdmin()) {
      throw new Error('Administrator access is required to delete supply updates.');
    }

    const docPath = `supplyUpdates/${id}`;
    try {
      await deleteDoc(doc(this.db, 'supplyUpdates', id));
    } catch (error) {
      this.handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  }

  async saveSiteSectionImage(
    rawInput: SaveSiteSectionImageInput,
  ): Promise<SiteSectionImageRecord> {
    if (!this.db || !this.isAdmin()) {
      throw new Error('Administrator access is required to update page section content.');
    }

    const clean = sanitizeSiteSectionImageInput(rawInput);
    const docPath = `siteImages/${clean.slotId}`;
    try {
      await setDoc(doc(this.db, 'siteImages', clean.slotId), {
        slotId: clean.slotId,
        page: clean.page,
        sectionLabel: clean.sectionLabel,
        imageUrl: clean.imageUrl,
        imageAlt: clean.imageAlt,
        kicker: clean.kicker,
        title: clean.title,
        subtitle: clean.subtitle,
        ctaLabel: clean.ctaLabel,
        badgeText: clean.badgeText,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      this.handleFirestoreError(error, OperationType.WRITE, docPath);
    }

    return {
      ...clean,
      updatedAtIso: new Date().toISOString(),
    };
  }

  async resetSiteSectionImage(slotId: SiteImageSlotId): Promise<void> {
    if (!this.db || !this.isAdmin()) {
      throw new Error('Administrator access is required to reset page section images.');
    }

    const docPath = `siteImages/${slotId}`;
    try {
      await deleteDoc(doc(this.db, 'siteImages', slotId));
    } catch (error) {
      this.handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  }
}
