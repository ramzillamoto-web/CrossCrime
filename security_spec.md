# Security Specification & Test Suite for Crosscrime Firestore Rules

## 1. Data Invariants

1. **User Identity Invariant**: A document in `/users/{userId}` can only be read, created, or updated by the authenticated user whose `request.auth.uid == userId`.
2. **UserId Match Invariant**: On creation and update, `incoming().userId` must strictly match `request.auth.uid` and `{userId}` path parameter.
3. **Immutability Invariant**: `userId`, `email`, and `createdAt` are immutable once established.
4. **Denial-of-Wallet Guard**: All string properties have strict size limits (`username.size() <= 40`, `email.size() <= 128`, `userId.size() <= 128`).
5. **No Unauthenticated Access**: Unauthenticated requests (`request.auth == null`) are rejected for all paths.
6. **Default Deny**: Any path outside `/users/{userId}` is unconditionally rejected.

---

## 2. The "Dirty Dozen" Threat Vectors & Reject Payloads

1. **Spoofed Owner ID**: Trying to set `userId: "attacker_uid"` when authenticated as `"victim_uid"`.
2. **Unauthenticated Read**: Attempting to read `/users/victim_uid` with `request.auth == null`.
3. **Cross-User Snooping**: Authenticated user `"attacker_uid"` attempting to read `/users/victim_uid`.
4. **Cross-User Overwrite**: Authenticated user `"attacker_uid"` attempting to write `/users/victim_uid`.
5. **Oversized Username**: Attempting to save a username with 500 characters to bloat storage.
6. **Invalid Path Injection**: Attempting to target document IDs containing path traversal characters (`../`).
7. **Negative Streak Poisoning**: Attempting to set `caseStreak` to negative numbers.
8. **Missing Mandatory Fields**: Attempting to create a user profile without `username` or `careerStats`.
9. **Ghost Fields Injection**: Attempting to update with unlisted fields like `isAdmin: true` or `role: "god_mode"`.
10. **Immutable Email Tampering**: Attempting to change `email` on update.
11. **Immutable UserId Tampering**: Attempting to change `userId` on update.
12. **Global Root Crawl**: Attempting to list all users without user-scoped query.

---

## 3. Test Invariants Matrix

| Case | Action | Target Path | Auth State | Expected Result |
|---|---|---|---|---|
| 1 | create | `/users/{auth.uid}` | Signed in as owner | ALLOW |
| 2 | create | `/users/{other.uid}` | Signed in as different user | DENY |
| 3 | get | `/users/{auth.uid}` | Signed in as owner | ALLOW |
| 4 | get | `/users/{other.uid}` | Signed in as different user | DENY |
| 5 | list | `/users` | Any | DENY |
| 6 | update | `/users/{auth.uid}` | Valid stats payload | ALLOW |
| 7 | update | `/users/{auth.uid}` | Mutating immutable `userId` | DENY |
| 8 | delete | `/users/{auth.uid}` | Any | DENY (or Owner only) |
| 9 | read | `/unauthorized_col/{id}` | Any | DENY |
