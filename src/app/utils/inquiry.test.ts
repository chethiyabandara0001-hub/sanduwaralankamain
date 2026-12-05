import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  formatInquiryWhatsAppMessage,
  formatMaterialLabels,
  generateInquiryReference,
  resolveMaterialBySlug,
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

test('generateInquiryReference creates deterministic UTC reference code', () => {
  const ref = generateInquiryReference(new Date('2026-08-14T09:05:32Z'));
  assert.equal(ref, 'SL-260814-090532');
});

test('buildWhatsAppUrl and formatInquiryWhatsAppMessage encode pre-filled inquiry cleanly', () => {
  const summary = formatInquiryWhatsAppMessage({
    reference: 'SL-260814-090532',
    submittedAtIso: '2026-08-14T09:05:32.000Z',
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
    fullName: 'Asha Silva',
    companyName: '',
    email: 'asha@greenfield.lk',
    phone: '+94 71 223 4455',
    materials: ['coconut-husks'],
    quantityNotes: '',
    message: 'Interested in whole coconut husks for processing.',
  });
  assert.ok(mailUrl.startsWith('mailto:merlinfiverr0@gmail.com?subject='));
  assert.equal(formatMaterialLabels(['coconut-husks', 'coconut-coir-fibre']), 'Coconut Husks, Coconut Coir Fibre');
});
