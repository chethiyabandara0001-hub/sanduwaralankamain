# Sanduwara Lanka — Firestore Security Specification

## 1. Data Invariants

1. **Default-Deny Safety Net**: Every document path not explicitly matched is denied for all reads and writes.
2. **Strict PII Isolation on `/inquiries/{inquiryId}`**: Inquiry documents contain PII (`email`, `phone`, `fullName`). No unauthenticated visitor or unrelated signed-in user may `get` or `list` another user's inquiry. Only a verified administrator (`isAdmin()`) or the verified creator (`resource.data.submittedByUid == request.auth.uid && request.auth.token.email_verified == true`) may read an inquiry.
3. **Zero Shadow Fields & Strict Boundaries**: Every inquiry write must match the exact 12 keys declared in `firebase-blueprint.json` with exact `minLength`, `maxLength`, regex `pattern`, and bounded `materials` allowlist (`1..3` items from `['coconut-husks', 'coconut-coir-fibre', 'coconut-husk-chips']`).
4. **Path Variable Hardening**: Single-document operations (`get`, `create`, `update`, `delete`) validate `isValidId(inquiryId)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
5. **Temporal Integrity & Immutability**: `createdAt == request.time` and `updatedAt == request.time` on `create`. On `update`, `createdAt`, `reference`, `submittedByUid`, `fullName`, `companyName`, `email`, `phone`, `materials`, `quantityNotes`, and `message` are immutable; only `status` and `updatedAt` may change, and `updatedAt == request.time`.
6. **Terminal State Locking**: Once an inquiry reaches `status == 'closed'`, non-admin updates are strictly blocked; admins retain status management access with full `isValidInquiry()` validation.
7. **Admin Registry Protection**: `/admins/{userId}` is read-only for the owner (`request.auth.uid == userId && isVerifiedUser()`) and strictly closed (`allow write: if false`) to prevent self-assigned privilege escalation.
8. **Cloudflare R2 URL-Only Images (Zero Image Blobs in Firestore)**: Raw image data URLs (`data:image/...`) and payloads > `2048` characters are strictly rejected by `isValidImagePayload(img)` across `/materialAvailability`, `/supplyUpdates`, and `/siteImages`. Only static `/assets/...`, R2 proxy paths `/api/r2/images/(materials|updates|sections)/...`, and HTTPS R2/CDN URLs are permitted.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return `PERMISSION_DENIED`)

1. **Shadow Field Injection (Create)**: Valid inquiry payload plus extra `"isAdmin": true` or `"isVerified": true` field -> rejected by `hasOnly`.
2. **Oversized Message / Denial of Wallet**: Inquiry with `message` > 2000 chars or `fullName` > 120 chars -> rejected by `.size()` bounds.
3. **ID Poisoning**: Document ID containing spaces, slashes, or > 128 characters -> rejected by `isValidId(inquiryId)`.
4. **Client Timestamp Forgery**: Inquiry setting `createdAt` to a client-chosen past timestamp instead of `request.time` -> rejected by `incoming().createdAt == request.time`.
5. **Invalid Material Injection**: Inquiry passing `materials: ["coconut-water"]` or `materials: []` or > 3 items -> rejected by allowlist and size guard.
6. **Status Shortcutting on Create**: Inquiry attempting to create a record with `status: "quoted"` instead of `"new"` -> rejected by create status gate.
7. **Identity Spoofing on Create**: Signed-in user A setting `submittedByUid` to user B's UID -> rejected by `submittedByUid == request.auth.uid`.
8. **Unverified Email Spoofing**: Account with email matching admin address but `email_verified: false` attempting `list` or `update` -> rejected by `request.auth.token.email_verified == true`.
9. **PII Blanket Read / Scraping**: Authenticated non-admin user attempting `get` or unfiltered `list` on `/inquiries` -> rejected by `isAdmin() || (isVerifiedUser() && resource.data.submittedByUid == request.auth.uid)`.
10. **Immutable Field Tampering (Update)**: Attempting to modify `email`, `message`, or `createdAt` during an update -> rejected by `affectedKeys().hasOnly(['status', 'updatedAt'])` and immutability checks.
11. **Value Poisoning (Update)**: Attempting to update `status` to `"approved"` or a boolean/number -> rejected by `isValidInquiry(incoming())` running first in `allow update`.
12. **Privilege Escalation on `/admins`**: Signed-in user attempting `setDoc` on `/admins/{ownUid}` to grant themselves admin role -> rejected by `allow write: if false`.
