import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

const blueprint = JSON.parse(
  readFileSync(resolve(process.cwd(), 'firebase-blueprint.json'), 'utf8'),
);
const rulesPath = resolve(process.cwd(), 'firestore.rules');

function readRules(): string {
  try {
    return readFileSync(rulesPath, 'utf8');
  } catch {
    return readFileSync(resolve(process.cwd(), 'DRAFT_firestore.rules'), 'utf8');
  }
}

test('rules enforce default-deny safety net and rules_version 2', () => {
  const rules = readRules();
  assert.match(rules, /rules_version\s*=\s*'2'/);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('Dirty Dozen #1, #2, #3, #4, #5: strict blueprint keys, bounds, IDs, timestamps, and material allowlist', () => {
  const rules = readRules();
  const props = blueprint.entities.QuotationInquiry.properties;

  // Exact blueprint maxLength synchronization
  assert.ok(rules.includes(`data.fullName.size() <= ${props.fullName.maxLength}`));
  assert.ok(rules.includes(`data.companyName.size() <= ${props.companyName.maxLength}`));
  assert.ok(rules.includes(`data.email.size() <= ${props.email.maxLength}`));
  assert.ok(rules.includes(`data.phone.size() <= ${props.phone.maxLength}`));
  assert.ok(rules.includes(`data.quantityNotes.size() <= ${props.quantityNotes.maxLength}`));
  assert.ok(rules.includes(`data.message.size() <= ${props.message.maxLength}`));

  // Shadow field prevention
  assert.match(rules, /data\.keys\(\)\.hasAll\(/);
  assert.match(rules, /data\.keys\(\)\.hasOnly\(/);

  // Path ID hardening
  assert.match(rules, /isValidId\(inquiryId\)/);
  assert.match(rules, /id\.matches\('\^\[a-zA-Z0-9_\\\\-\]\+\$'\)/);

  // Temporal integrity
  assert.match(rules, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rules, /incoming\(\)\.updatedAt == request\.time/);

  // Bounded material list with validated slug format
  assert.match(rules, /materials\.size\(\) >= 1/);
  assert.match(rules, /materials\.size\(\) <= 8/);
  assert.match(rules, /materials\[0\]\.matches\('\^\[a-z0-9\\\\-\]\+\$'\)/);
});

test('Dirty Dozen #6-#12: identity integrity, email_verified, PII protection, action-based updates, and admin lock', () => {
  const rules = readRules();

  // #6 Status shortcutting blocked on create
  assert.match(rules, /incoming\(\)\.status == 'new'/);

  // #7 & #8 Email verified + identity spoofing blocked
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /data\.submittedByUid == request\.auth\.uid/);

  // #9 Secure list query checks resource.data directly
  assert.match(rules, /resource\.data\.submittedByUid == request\.auth\.uid \|\| isAdmin\(\)/);

  // #10 & #11 Validation helper wraps update & affectedKeys allowlist enforced
  assert.match(
    rules,
    /allow update: if isValidId\(inquiryId\)\s*&& isValidInquiry\(incoming\(\)\)/,
  );
  assert.match(rules, /affectedKeys\(\)\.hasOnly\(\['status', 'updatedAt'\]\)/);

  // #12 Admin registry strictly write-locked
  assert.match(rules, /match \/admins\/\{userId\}[\s\S]*allow create, update, delete: if false;/);
});

test('MaterialAvailability collection enforces blueprint bounds, image validation, published-only public reads, and admin-only writes', () => {
  const rules = readRules();
  const availProps = blueprint.entities.MaterialAvailability.properties;

  assert.ok(rules.includes(`data.name.size() <= ${availProps.name.maxLength}`));
  assert.ok(rules.includes(`data.note.size() <= ${availProps.note.maxLength}`));
  assert.ok(rules.includes(`data.shortDescription.size() <= ${availProps.shortDescription.maxLength}`));
  assert.ok(rules.includes(`data.fullDescription.size() <= ${availProps.fullDescription.maxLength}`));
  assert.ok(rules.includes(`img.size() <= ${availProps.imageUrl.maxLength}`));
  assert.ok(rules.includes("!img.matches('^data:.*')"));
  assert.ok(rules.includes('^/api/r2/images/'));
  assert.match(
    rules,
    /match \/materialAvailability\/\{materialSlug\}[\s\S]*allow list: if resource\.data\.published == true \|\| isAdmin\(\);/,
  );
  assert.match(
    rules,
    /match \/materialAvailability\/\{materialSlug\}[\s\S]*allow create: if isValidMaterialSlug\(materialSlug\)\s*&& isAdmin\(\)/,
  );
});

test('SupplyUpdate collection enforces strict schema bounds, image payload checks, published-only public reads, and admin-only writes', () => {
  const rules = readRules();
  const updateProps = blueprint.entities.SupplyUpdate.properties;

  assert.ok(rules.includes(`data.title.size() >= ${updateProps.title.minLength}`));
  assert.ok(rules.includes(`data.title.size() <= ${updateProps.title.maxLength}`));
  assert.ok(rules.includes(`data.summary.size() >= ${updateProps.summary.minLength}`));
  assert.ok(rules.includes(`data.summary.size() <= ${updateProps.summary.maxLength}`));
  assert.ok(rules.includes(`data.imageAlt.size() <= ${updateProps.imageAlt.maxLength}`));
  assert.match(
    rules,
    /match \/supplyUpdates\/\{updateId\}[\s\S]*allow list: if resource\.data\.published == true \|\| isAdmin\(\);/,
  );
  assert.match(
    rules,
    /match \/supplyUpdates\/\{updateId\}[\s\S]*allow create: if isValidId\(updateId\)\s*&& isAdmin\(\)/,
  );
  assert.match(
    rules,
    /match \/supplyUpdates\/\{updateId\}[\s\S]*incoming\(\)\.createdAt == existing\(\)\.createdAt/,
  );
});

test('SiteSectionImage collection enforces strict schema bounds, image payload checks, public reads, and admin-only writes', () => {
  const rules = readRules();
  const imgProps = blueprint.entities.SiteSectionImage.properties;

  assert.ok(rules.includes(`data.sectionLabel.size() <= ${imgProps.sectionLabel.maxLength}`));
  assert.ok(rules.includes(`data.imageAlt.size() <= ${imgProps.imageAlt.maxLength}`));
  assert.ok(rules.includes(`data.kicker.size() <= ${imgProps.kicker.maxLength}`));
  assert.ok(rules.includes(`data.title.size() <= ${imgProps.title.maxLength}`));
  assert.ok(rules.includes(`data.subtitle.size() <= ${imgProps.subtitle.maxLength}`));
  assert.ok(rules.includes(`data.ctaLabel.size() <= ${imgProps.ctaLabel.maxLength}`));
  assert.ok(rules.includes('isValidOptionalImagePayload(data.imageUrl)'));
  assert.ok(rules.includes(`data.badgeText.size() <= ${imgProps.badgeText.maxLength}`));
  assert.match(
    rules,
    /match \/siteImages\/\{slotId\}[\s\S]*allow create: if isValidMaterialSlug\(slotId\)\s*&& isAdmin\(\)\s*&& isValidSiteSectionImage\(incoming\(\), slotId\)/,
  );
  assert.match(
    rules,
    /match \/siteImages\/\{slotId\}[\s\S]*incoming\(\)\.slotId == existing\(\)\.slotId/,
  );
});


