import test from 'node:test';
import assert from 'node:assert/strict';
import {MATERIALS, SITE_IMAGE_SLOTS} from '../data/catalog';
import {
  buildAdminReplyMailtoUrl,
  buildAdminReplyWhatsAppUrl,
  buildMaterialEditorSeed,
  computeInquiryMetrics,
  exportInquiriesToCsv,
  filterInquiries,
  generateSupplyUpdateId,
  isValidSiteImageSlotId,
  mergePublishedMaterialWithCatalog,
  parseApplicationsInput,
  PersistedInquiryRecord,
  resolveLiveCatalogMaterials,
  resolveLiveSiteImages,
  sanitizeAvailabilityNote,
  sanitizePublishedMaterialInput,
  sanitizeSiteSectionImageInput,
  slugifyMaterialName,
  validateMaterialCatalogInput,
  validateSupplyUpdateInput,
} from './admin';

const SAMPLE_INQUIRIES: PersistedInquiryRecord[] = [
  {
    id: 'SL-261205-100001',
    reference: 'SL-261205-100001',
    fullName: 'Nimal Perera',
    companyName: 'Lanka Agri Substrates',
    email: 'nimal@lankaagri.lk',
    phone: '+94 77 123 4567',
    materials: ['coconut-coir-fibre', 'coconut-husk-chips'],
    quantityNotes: '10 metric tons monthly',
    message: 'Looking for steady supply of coir fibre and husk chips for nursery blends.',
    status: 'new',
    submittedByUid: '',
    createdAtIso: '2026-12-05T08:15:00.000Z',
  },
  {
    id: 'SL-261205-100002',
    reference: 'SL-261205-100002',
    fullName: 'Amaya Silva',
    companyName: 'GreenField Horticulture',
    email: 'amaya@greenfield.lk',
    phone: '+94 71 987 6543',
    materials: ['coconut-husks'],
    quantityNotes: 'Quarterly bulk loads',
    message: 'Need raw coconut husks delivered to Kurunegala yard.',
    status: 'quoted',
    submittedByUid: 'uid-amaya',
    createdAtIso: '2026-12-04T14:30:00.000Z',
  },
  {
    id: 'SL-261205-100003',
    reference: 'SL-261205-100003',
    fullName: 'Kasun Fernando',
    companyName: 'Ceylon Rope Works',
    email: 'kasun@ceylonrope.lk',
    phone: '+94 76 555 2211',
    materials: ['coconut-coir-fibre'],
    quantityNotes: '5 tons trial order',
    message: 'Requesting quotation for natural coir fibre bales.',
    status: 'closed',
    submittedByUid: '',
    createdAtIso: '2026-12-03T11:00:00.000Z',
  },
];

test('computeInquiryMetrics tallies statuses and per-material demand accurately', () => {
  const metrics = computeInquiryMetrics(SAMPLE_INQUIRIES);
  assert.equal(metrics.total, 3);
  assert.equal(metrics.newCount, 1);
  assert.equal(metrics.reviewedCount, 0);
  assert.equal(metrics.quotedCount, 1);
  assert.equal(metrics.closedCount, 1);
  assert.equal(metrics.byMaterial['coconut-husks'], 1);
  assert.equal(metrics.byMaterial['coconut-coir-fibre'], 2);
  assert.equal(metrics.byMaterial['coconut-husk-chips'], 1);
});

test('filterInquiries filters by search text, status, and material slug', () => {
  const byStatus = filterInquiries(SAMPLE_INQUIRIES, {
    search: '',
    status: 'quoted',
    material: 'all',
  });
  assert.equal(byStatus.length, 1);
  assert.equal(byStatus[0].reference, 'SL-261205-100002');

  const byMaterial = filterInquiries(SAMPLE_INQUIRIES, {
    search: '',
    status: 'all',
    material: 'coconut-coir-fibre',
  });
  assert.equal(byMaterial.length, 2);

  const bySearch = filterInquiries(SAMPLE_INQUIRIES, {
    search: 'kurunegala',
    status: 'all',
    material: 'all',
  });
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].fullName, 'Amaya Silva');

  const combined = filterInquiries(SAMPLE_INQUIRIES, {
    search: 'nimal',
    status: 'new',
    material: 'coconut-husk-chips',
  });
  assert.equal(combined.length, 1);
  assert.equal(combined[0].reference, 'SL-261205-100001');
});

test('exportInquiriesToCsv escapes quotes, commas, newlines, and spreadsheet formula prefixes', () => {
  const csv = exportInquiriesToCsv([
    {
      ...SAMPLE_INQUIRIES[0],
      companyName: '=HYPERLINK("http://evil")',
      message: 'Line 1, "quoted"\nLine 2',
    },
  ]);

  const lines = csv.split('\r\n');
  assert.match(lines[0], /^Reference,Status,Submitted At \(UTC\)/);
  assert.ok(csv.includes(`"'=HYPERLINK(""http://evil"")"`));
  assert.ok(csv.includes(`"Line 1, ""quoted""\nLine 2"`));
});

test('admin reply helpers build targeted buyer WhatsApp and mailto links', () => {
  const waUrl = buildAdminReplyWhatsAppUrl(SAMPLE_INQUIRIES[0]);
  assert.ok(waUrl.startsWith('https://wa.me/94771234567?text='));
  assert.ok(decodeURIComponent(waUrl).includes('SL-261205-100001'));

  const mailUrl = buildAdminReplyMailtoUrl(SAMPLE_INQUIRIES[1]);
  assert.ok(mailUrl.startsWith('mailto:amaya%40greenfield.lk?subject='));
  assert.ok(decodeURIComponent(mailUrl).includes('SL-261205-100002'));
});

test('published material helpers enforce blueprint lengths, Cloudflare R2 URLs, and reject base64 image storage', () => {
  const base = MATERIALS[0];
  const draftRecord = {
    ...buildMaterialEditorSeed(base.slug),
    note: 'Draft note not yet published',
    shortDescription: 'Draft short description',
    published: false,
  };

  const mergedDraft = mergePublishedMaterialWithCatalog(base, draftRecord);
  assert.equal(mergedDraft.publishedRecord, null);
  assert.equal(mergedDraft.shortDescription, base.shortDescription);

  const sampleR2Url = 'https://pub-sanduwara.r2.dev/materials/coconut-husks-1765000000000-a1b2c3d4.webp';
  const publishedRecord = {
    ...draftRecord,
    name: 'Kurunegala Coconut Husks',
    note: 'Live harvest lots open for quotation.',
    shortDescription: 'Fresh Kurunegala coconut husks now available.',
    fullDescription: 'Live full description from Firestore.',
    imageUrl: sampleR2Url,
    imageAlt: 'Uploaded coconut husks photo from Cloudflare R2',
    published: true,
  };

  const mergedPublished = mergePublishedMaterialWithCatalog(base, publishedRecord);
  assert.equal(mergedPublished.publishedRecord?.published, true);
  assert.equal(mergedPublished.name, 'Kurunegala Coconut Husks');
  assert.equal(mergedPublished.image, sampleR2Url);
  assert.equal(mergedPublished.supplyContext, 'Live harvest lots open for quotation.');

  // Custom added material in Firestore linked to an R2 proxy path
  const customSlug = slugifyMaterialName('Compressed Coco Peat Bales');
  assert.equal(customSlug, 'compressed-coco-peat-bales');
  const proxyR2Url = `/api/r2/images/materials/${customSlug}-1765000000000-a1b2c3d4.webp`;

  const resolvedCatalog = resolveLiveCatalogMaterials({
    [base.slug]: publishedRecord,
    [customSlug]: {
      materialSlug: customSlug,
      index: '04',
      name: 'Compressed Coco Peat Bales',
      availability: 'available',
      note: 'Available for commercial orders.',
      shortDescription: 'Natural coco peat substrate blocks.',
      fullDescription: 'Sieved and prepared coconut coir pith blocks for commercial nurseries.',
      applications: parseApplicationsInput('- Commercial nurseries\n- Hydroponic growing media'),
      imageUrl: proxyR2Url,
      imageAlt: 'Compressed coco peat bales',
      published: true,
      updatedAtIso: '2026-12-05T18:00:00.000Z',
    },
  });
  assert.equal(resolvedCatalog.length, 2);
  assert.equal(resolvedCatalog[1].slug, 'compressed-coco-peat-bales');
  assert.equal(resolvedCatalog[1].image, proxyR2Url);
  assert.equal(resolvedCatalog[1].applications.length, 2);

  const sanitized = sanitizePublishedMaterialInput({
    materialSlug: 'coconut-husks',
    index: '01',
    name: 'Coconut Husks',
    availability: 'available',
    note: 'x'.repeat(300),
    shortDescription: 'y'.repeat(400),
    fullDescription: 'z'.repeat(1200),
    applications: ['App 1', 'App 2'],
    imageUrl: sampleR2Url,
    imageAlt: 'Husks photo',
    published: true,
  });
  assert.equal(sanitized.note.length, 220);
  assert.equal(sanitized.shortDescription.length, 320);
  assert.equal(sanitized.fullDescription.length, 900);
  assert.equal(sanitized.imageUrl, sampleR2Url);
  assert.equal(sanitizeAvailabilityNote('  trimmed  '), 'trimmed');

  const validation = validateMaterialCatalogInput(sanitized);
  assert.equal(validation.valid, true);

  // Base64 data URLs must NEVER pass validation or sanitization for Firestore writes
  const rejectedDataUrl = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==';
  const invalidValidation = validateMaterialCatalogInput({
    ...sanitized,
    imageUrl: rejectedDataUrl,
  });
  assert.equal(invalidValidation.valid, false);
  assert.ok(invalidValidation.errors.imageUrl);

  const sanitizedFallback = sanitizePublishedMaterialInput({
    ...sanitized,
    imageUrl: rejectedDataUrl,
  });
  assert.ok(!sanitizedFallback.imageUrl.startsWith('data:'));
});

test('supply update validation and ID generator accept R2 image URLs and reject base64 data URLs', () => {
  const invalid = validateSupplyUpdateInput({
    title: 'Hi',
    summary: 'Too short',
    materialSlug: 'all',
    imageUrl: '',
    imageAlt: '',
    published: true,
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.summary);

  const valid = validateSupplyUpdateInput({
    title: 'December Coir Fibre Batch Ready',
    summary: 'Sun-dried natural coir fibre lots are prepared and open for commercial quotation.',
    materialSlug: 'coconut-coir-fibre',
    imageUrl: '/api/r2/images/updates/coconut-coir-fibre-1765000000000-deadbeef.webp',
    imageAlt: 'Coir fibre batch photo',
    published: true,
  });
  assert.equal(valid.valid, true);

  const base64Rejected = validateSupplyUpdateInput({
    title: 'December Coir Fibre Batch Ready',
    summary: 'Sun-dried natural coir fibre lots are prepared and open for commercial quotation.',
    materialSlug: 'coconut-coir-fibre',
    imageUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==',
    imageAlt: 'Coir fibre batch photo',
    published: true,
  });
  assert.equal(base64Rejected.valid, false);
  assert.ok(base64Rejected.errors.imageUrl);

  const id = generateSupplyUpdateId(new Date('2026-12-05T10:35:12.045Z'));
  assert.equal(id, 'UPD-261205-103512045');
  assert.match(id, /^[a-zA-Z0-9_-]+$/);
});

test('site section image & text slot helpers resolve all 22 page & section slots using R2 URLs without storing data URLs', () => {
  assert.equal(SITE_IMAGE_SLOTS.length, 22);
  assert.equal(isValidSiteImageSlotId('home-hero'), true);
  assert.equal(isValidSiteImageSlotId('home-pillars-strip'), true);
  assert.equal(isValidSiteImageSlotId('home-products-intro'), true);
  assert.equal(isValidSiteImageSlotId('home-cta-accent'), true);
  assert.equal(isValidSiteImageSlotId('brand-logo'), true);
  assert.equal(isValidSiteImageSlotId('unknown-slot'), false);

  const defaultResolved = resolveLiveSiteImages({});
  assert.equal(Object.keys(defaultResolved).length, 22);
  assert.equal(defaultResolved['home-hero'].isCustomized, false);
  assert.equal(defaultResolved['home-hero'].kicker, 'Better');

  const customR2Url = '/api/r2/images/sections/home-hero-1765000000000-cafe1234.webp';
  const sanitized = sanitizeSiteSectionImageInput({
    slotId: 'home-hero',
    imageUrl: customR2Url,
    imageAlt: 'Custom Cloudflare R2 hero photo of Kurunegala coconut husks',
    kicker: 'Greener',
    title: 'Premium Coconut Materials | for a | Future',
    subtitle: 'Updated hero subtitle synced from Firestore.',
    ctaLabel: 'Browse Catalog | Our Process',
    badgeText: '100% Natural | Direct From Estates | Commercial Supply',
  });
  assert.equal(sanitized.page, 'home');
  assert.equal(sanitized.imageUrl, customR2Url);
  assert.equal(sanitized.kicker, 'Greener');
  assert.equal(sanitized.title, 'Premium Coconut Materials | for a | Future');

  const overriddenResolved = resolveLiveSiteImages({
    'home-hero': {
      ...sanitized,
      updatedAtIso: '2026-12-05T19:00:00.000Z',
    },
  });
  assert.equal(overriddenResolved['home-hero'].isCustomized, true);
  assert.equal(overriddenResolved['home-hero'].imageUrl, customR2Url);
  assert.equal(overriddenResolved['home-hero'].kicker, 'Greener');
  assert.equal(
    overriddenResolved['home-hero'].subtitle,
    'Updated hero subtitle synced from Firestore.',
  );
  assert.equal(
    overriddenResolved['home-hero'].imageAlt,
    'Custom Cloudflare R2 hero photo of Kurunegala coconut husks',
  );

  // Optional Section 3 background image starts empty and preserves custom text when cleared
  assert.equal(defaultResolved['home-products-intro'].imageUrl, '');
  const clearedSection3 = sanitizeSiteSectionImageInput({
    slotId: 'home-products-intro',
    imageUrl: '',
    imageAlt: '',
    title: 'Discover Our Natural Materials Range',
  });
  assert.equal(clearedSection3.imageUrl, '');
  assert.equal(clearedSection3.title, 'Discover Our Natural Materials Range');

  const resolvedWithClearedBg = resolveLiveSiteImages({
    'home-products-intro': {
      ...clearedSection3,
      updatedAtIso: '2026-12-05T20:00:00.000Z',
    },
  });
  assert.equal(resolvedWithClearedBg['home-products-intro'].isCustomized, true);
  assert.equal(resolvedWithClearedBg['home-products-intro'].imageUrl, '');
  assert.equal(
    resolvedWithClearedBg['home-products-intro'].title,
    'Discover Our Natural Materials Range',
  );

  // Raw base64 data URLs are stripped back to default slot asset during Firestore write sanitization
  const dataUrlAttempt = sanitizeSiteSectionImageInput({
    slotId: 'home-hero',
    imageUrl: `data:image/webp;base64,${'A'.repeat(2000)}`,
    imageAlt: 'Disallowed data URL',
  });
  assert.ok(!dataUrlAttempt.imageUrl.startsWith('data:'));
});


