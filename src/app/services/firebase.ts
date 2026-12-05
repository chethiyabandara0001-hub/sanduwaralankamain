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
  doc,
  Firestore,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../../firebase-applet-config.json';
import {MaterialSlug} from '../data/catalog';
import {
  generateInquiryReference,
  InquiryStatus,
  QuotationInquiryInput,
  sanitizeInquiryInput,
  SubmittedQuotation,
} from '../utils/inquiry';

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

export interface PersistedInquiryRecord {
  id: string;
  reference: string;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  materials: MaterialSlug[];
  quantityNotes: string;
  message: string;
  status: InquiryStatus;
  submittedByUid: string;
  createdAtIso: string;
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

    void this.testConnection();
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

  private handleFirestoreError(
    error: unknown,
    operationType: OperationType,
    path: string | null,
  ): never {
    const currentUser = this.auth?.currentUser ?? null;
    const errInfo: FirestoreErrorInfo = {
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
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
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

  async fetchInquiries(): Promise<PersistedInquiryRecord[]> {
    const currentUser = this.auth?.currentUser ?? null;
    if (!this.db || !currentUser || !currentUser.emailVerified) {
      return [];
    }

    const collectionPath = 'inquiries';
    try {
      const inquiriesRef = collection(this.db, collectionPath);
      const q = this.isAdmin()
        ? query(inquiriesRef, orderBy('createdAt', 'desc'), limit(50))
        : query(
            inquiriesRef,
            where('submittedByUid', '==', currentUser.uid),
            limit(50),
          );

      const snapshot = await getDocs(q);
      const records = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        const createdAtRaw = data['createdAt'];
        const createdAtIso =
          createdAtRaw instanceof Timestamp
            ? createdAtRaw.toDate().toISOString()
            : new Date().toISOString();

        return {
          id: docSnap.id,
          reference: String(data['reference'] ?? docSnap.id),
          fullName: String(data['fullName'] ?? ''),
          companyName: String(data['companyName'] ?? ''),
          email: String(data['email'] ?? ''),
          phone: String(data['phone'] ?? ''),
          materials: Array.isArray(data['materials'])
            ? (data['materials'] as MaterialSlug[])
            : [],
          quantityNotes: String(data['quantityNotes'] ?? ''),
          message: String(data['message'] ?? ''),
          status: (data['status'] as InquiryStatus) ?? 'new',
          submittedByUid: String(data['submittedByUid'] ?? ''),
          createdAtIso,
        };
      });

      return records.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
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
}
