# Security Specification - KumbuCasa Platform

## 1. Data Invariants
1. Profiles (`/profiles/{userId}`):
   - A user can only create and update their own profile (`request.auth.uid == userId`).
   - Role escalation is forbidden: standard users cannot grant themselves 'admin' role.
   - PII protection: only the owner or an admin can access full sensitive profile data.

2. Properties (`/properties/{propertyId}`):
   - Public can only read properties where `status == 'published'`.
   - Property owner (`ownerId == request.auth.uid`) or admin can read drafts, in-review, suspended, sold, or archived listings.
   - On creation, `ownerId` must strictly match `request.auth.uid`.
   - Normal users cannot alter `riskLevel`, `isFeatured`, or set `status == 'published'` if flagged for review by moderation.
   - Admin (`isAdmin()`) can update any property's status, riskLevel, isFeatured, and moderationNotes.

3. Favorites (`/favorites/{favoriteId}`):
   - Only authenticated users can manage their favorites.
   - A user can only read and write their own favorites (`resource.data.userId == request.auth.uid` or incoming `userId == request.auth.uid`).

4. Reports (`/reports/{reportId}`):
   - Any authenticated user can create a report against an existing property listing.
   - Reporter cannot view or list other users' reports (only admins can list all reports).

5. Audit Logs (`/auditLogs/{logId}`):
   - Read and write restricted exclusively to administrators (`isAdmin()`).

## 2. The Dirty Dozen Payloads (Designed to Fail)
1. Shadow update with ghost fields on Property: `{ ..., ghostField: "unauthorized_backdoor" }` -> REJECTED
2. Role Escalation in UserProfile: `{ role: "admin" }` by non-admin -> REJECTED
3. Spoofed Property Creation: `{ ownerId: "someone_else_uid", title: "Villa Talatona" }` -> REJECTED
4. Price as string or negative: `{ price: -500000 }` or `{ price: "five million" }` -> REJECTED
5. Document ID poisoning: Property ID containing non-alphanumeric special path chars -> REJECTED
6. PII Scraping: Unauthenticated or non-owner listing all user profiles -> REJECTED
7. Unauthorized Listing Approval: Non-admin changing `status: 'suspended'` -> `status: 'published'` -> REJECTED
8. Blanket Unfiltered Query: Querying all private draft properties across all users -> REJECTED
9. Favorite Hijacking: Creating a favorite document with another user's `userId` -> REJECTED
10. Malicious Report Modification: Modifying another user's report or changing status from `pending` to `dismissed` without admin role -> REJECTED
11. Massive 2MB String in description: Exceeding `maxLength` boundary (5,000 chars) -> REJECTED
12. Tampering with Immutable Fields: Changing `ownerId` or `createdAt` on update -> REJECTED
