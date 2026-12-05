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

  // Bounded material allowlist
  assert.match(rules, /materials\.size\(\) >= 1/);
  assert.match(rules, /materials\.size\(\) <= 3/);
  assert.match(
    rules,
    /materials\.hasOnly\(\['coconut-husks', 'coconut-coir-fibre', 'coconut-husk-chips'\]\)/,
  );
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
