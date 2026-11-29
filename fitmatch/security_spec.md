# FITMATCH Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **PII Isolation**: User profile documents (`/users/{userId}`) contain email and name PII; only the authenticated verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) or a verified admin (`isAdmin()`) may read or list them.
2. **Owner-Bound Subcollections**: Measurement profiles (`/users/{userId}/profiles/{profileId}`), measurement history (`/users/{userId}/measurementHistory/{entryId}`), and saved comparisons (`/users/{userId}/comparisons/{comparisonId}`) require both parent existence (`exists(/databases/$(database)/documents/users/$(userId))`) and `userId == request.auth.uid` on every write, plus `resource.data.userId == request.auth.uid` on list queries.
3. **No Self-Assigned Admin Privileges**: Users cannot write to `/admins/{adminUid}` or inject `role`/`isAdmin` fields into `/users/{userId}`. Admin status is strictly derived from verified email (`rizzlyp85@gmail.com` with `email_verified == true`) or an existing `/admins/{uid}` record.
4. **Admin-Only Catalog Mutations**: Public sizing catalog collections (`/brands/{brandId}` and `/sizeCharts/{chartId}`) are readable by all visitors (supporting Demo Mode and logged-in Size Finder) but writable exclusively by `isAdmin()`.
5. **Temporal & Key Integrity**: Every create enforces `createdAt == request.time`, `keys().hasAll(...)`, `keys().hasOnly(...)`, and `isValidId()` path checks. Every update starts with `isValid[Entity](incoming())`, verifies `createdAt == existing().createdAt`, `updatedAt == request.time`, and restricts mutated keys with `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Shadow Field Injection on Profile**: `{ uid, label: "Fit", ..., isAdmin: true }` -> Rejected by `keys().hasOnly(...)`.
2. **Identity Spoofing on Measurement Profile**: Authenticated as `userA` writing to `/users/userB/profiles/p1` with `userId: "userA"` -> Rejected by `request.auth.uid == userId`.
3. **Cross-Owner Reference Spoofing**: Writing to `/users/userA/profiles/p1` with `userId: "userB"` -> Rejected by `data.userId == request.auth.uid`.
4. **Email Spoofing Attack**: Token with `email: "rizzlyp85@gmail.com"` and `email_verified: false` attempting admin write to `/brands/nike` -> Rejected by `request.auth.token.email_verified == true`.
5. **ID Poisoning Attack**: Document ID exceeding 128 chars or containing `$` / `/` -> Rejected by `isValidId()`.
6. **Denial-of-Wallet String Bloat**: `displayName` or `label` with 10,000 characters -> Rejected by `.size() <= 80` / `.size() <= 60`.
7. **Unbounded Array Attack**: `recentlyViewedBrands` with 50 items -> Rejected by `.size() <= 10`.
8. **Fake Timestamp Injection**: `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> Rejected by `data.createdAt == request.time`.
9. **Immutable Owner Mutation**: Update changing `uid` or `userId` or `createdAt` -> Rejected by immutability checks and `affectedKeys().hasOnly(...)`.
10. **PII Blanket List Scraping**: Non-admin user querying `collection(db, 'users')` -> Rejected because `allow list: if isAdmin()`.
11. **Non-Admin Brand Tampering**: Standard user updating `/brands/nike` `sourceUrl` -> Rejected by `isAdmin()`.
12. **Orphan Subcollection Write**: Creating `/users/{uid}/profiles/p1` when parent `/users/{uid}` does not exist -> Rejected by Master Gate `exists(/databases/$(database)/documents/users/$(userId))`.
