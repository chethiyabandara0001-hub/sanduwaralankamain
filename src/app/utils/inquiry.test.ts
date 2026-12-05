import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BLUEPRINT_LIMITS,
  BLUEPRINT_PATTERNS,
  buildMailtoUrl,
  buildWhatsAppUrl,
  formatInquiryWhatsAppMessage,
  formatMaterialLabels,
  generateInquiryReference,
  resolveMaterialBySlug,
  sanitizeInquiryInput,
  validateQuotationInquiry,
} from './inquiry';

test('resolveMaterialBySlug resolves known slugs and returns null for unknown values', () => {
  assert.equal(resolveMaterialBySlug('coconut-husks')?.name, 'Coconut Husks');
  assert.equal(resolveMaterialBySlug('  COCONUT-COIR-FIBRE ')?.name, 'Coconut Coir Fibre');
  assert.equal(resolveMaterialBySlug('coconut-husk-chips')?.name, 'Coconut Husk Chips');
  assert.equal(resolveMaterialBySlug('coconut-water'), null);
  assert.equal(resolveMaterialBySlug(null), null);
});

test('validateQuotationInquiry rejects empty or invalid submissions with clear messages', () => {
  const emptyResult = validateQuotationInquiry({
    fullName: '',
    companyName: '',
    email: 'invalid-email',
    phone: '123',
    materials: [],
    quantityNotes: '',
    message: 'Hi',
  });

  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.fullName);
  assert.ok(emptyResult.errors.email);
  assert.ok(emptyResult.errors.phone);
  assert.ok(emptyResult.errors.materials);
  assert.ok(emptyResult.errors.message);
});

test('validateQuotationInquiry enforces blueprint maxLength bounds', () => {
  const oversizedResult = validateQuotationInquiry({
    fullName: 'A'.repeat(BLUEPRINT_LIMITS.fullNameMax + 1),
    companyName: 'B'.repeat(BLUEPRINT_LIMITS.companyNameMax + 1),
    email: 'test@example.com',
    phone: '+94 77 412 8890',
    materials: ['coconut-husks'],
    quantityNotes: 'Q'.repeat(BLUEPRINT_LIMITS.quantityNotesMax + 1),
    message: 'M'.repeat(BLUEPRINT_LIMITS.messageMax + 1),
  });

  assert.equal(oversizedResult.valid, false);
  assert.ok(oversizedResult.errors.fullName);
  assert.ok(oversizedResult.errors.companyName);
  assert.ok(oversizedResult.errors.quantityNotes);
  assert.ok(oversizedResult.errors.message);
});

test('sanitizeInquiryInput trims strings, deduplicates materials, and respects blueprint bounds', () => {
  const sanitized = sanitizeInquiryInput({
    fullName: '  Nimal Perera  ',
    companyName: '  Lanka Coir  ',
    email: '  nimal@lankacoir.lk ',
    phone: ' +94 77 123 4567 ',
    materials: ['coconut-husks', 'coconut-husks', 'coconut-coir-fibre'],
    quantityNotes: '  Monthly loads  ',
    message: '  Requesting availability and pricing details.  ',
  });

  assert.equal(sanitized.fullName, 'Nimal Perera');
  assert.deepEqual(sanitized.materials, ['coconut-husks', 'coconut-coir-fibre']);
});

test('validateQuotationInquiry accepts complete valid business inquiries', () => {
  const validResult = validateQuotationInquiry({
    fullName: 'Nimal Perera',
    companyName: 'Lanka Growers Ltd',
    email: 'procurement@lankagrowers.lk',
    phone: '+94 77 412 8890',
    materials: ['coconut-coir-fibre', 'coconut-husk-chips'],
    quantityNotes: 'Monthly recurring commercial loads',
    message: 'Looking for quotation details and seasonal availability for horticulture substrate.',
  });

  assert.equal(validResult.valid, true);
  assert.deepEqual(validResult.errors, {});
});

test('generateInquiryReference creates deterministic UTC reference matching blueprint pattern', () => {
  const ref = generateInquiryReference(new Date('2026-08-14T09:05:32Z'));
  assert.equal(ref, 'SL-260814-090532');
  assert.ok(BLUEPRINT_PATTERNS.reference.test(ref));
});

test('buildWhatsAppUrl and formatInquiryWhatsAppMessage encode pre-filled inquiry cleanly', () => {
  const summary = formatInquiryWhatsAppMessage({
    reference: 'SL-260814-090532',
    submittedAtIso: '2026-08-14T09:05:32.000Z',
    status: 'new',
    persistedToCloud: true,
    fullName: 'Asha Silva',
    companyName: 'Greenfield Nurseries',
    email: 'asha@greenfield.lk',
    phone: '+94 71 223 4455',
    materials: ['coconut-husk-chips'],
    quantityNotes: 'Flexible quarterly supply',
    message: 'Requesting availability and pricing for coconut husk chips.',
  });

  assert.match(summary, /Sanduwara Lanka/);
  assert.match(summary, /SL-260814-090532/);
  assert.match(summary, /Coconut Husk Chips/);

  const waUrl = buildWhatsAppUrl('+94 70 309 0130', summary);
  assert.ok(waUrl.startsWith('https://wa.me/94703090130?text='));
  assert.ok(waUrl.includes(encodeURIComponent('SL-260814-090532')));

  const mailUrl = buildMailtoUrl({
    reference: 'SL-260814-090532',
    submittedAtIso: '2026-08-14T09:05:32.000Z',
    status: 'new',
    persistedToCloud: true,
    fullName: 'Asha Silva',
    companyName: '',
    email: 'asha@greenfield.lk',
    phone: '+94 71 223 4455',
    materials: ['coconut-husks'],
    quantityNotes: '',
    message: 'Interested in whole coconut husks for processing.',
  });
  assert.ok(mailUrl.startsWith('mailto:merlinfiverr0@gmail.com?subject='));
  assert.equal(
    formatMaterialLabels(['coconut-husks', 'coconut-coir-fibre']),
    'Coconut Husks, Coconut Coir Fibre',
  );
});
