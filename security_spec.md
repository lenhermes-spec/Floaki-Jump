# Floaki Jump Security Specification

## 1. Data Invariants
1. **PII Isolation**: Player `email` and real `name` are stored exclusively in `/users/{userId}/private/profile` and are never exposed in `/leaderboard/{entryId}` or readable by other users.
2. **Owner-Bound Identity**: Every write to `/users/{userId}/private/profile` and `/leaderboard/{entryId}` requires `request.auth != null`, `request.auth.token.email_verified == true`, `request.auth.uid == userId` (or `entryId`), and `incoming().uid == request.auth.uid`.
3. **Strict Schema & Bounds**: Unknown shadow fields are rejected (`hasOnly`). Strings (`email`, `name`, `username`, `uid`) have explicit type, regex, and `.size()` limits. Scores and altitudes are bounded non-negative integers.
4. **Immutable Fields & Temporal Integrity**: `uid` and `createdAt` cannot be modified after creation. `createdAt` (on create) and `updatedAt` (on create and update) must equal `request.time`.
5. **High-Score Integrity**: Leaderboard updates only permit updating `username`, `score`, `altitudeMeters`, and `updatedAt`, and require `score >= existing().score` when updating scores (or keeping the same score when renaming `username`).
6. **Public Leaderboard Query Enforcement**: `allow list` on `/leaderboard/{entryId}` requires authentication and explicitly validates `existing().isPublic == true && existing().score is int && existing().score >= 0`.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Unauthenticated Leaderboard Create**: `auth = null` creating `/leaderboard/user1` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: `auth = { uid: 'user1', email_verified: false }` creating `/leaderboard/user1` -> `PERMISSION_DENIED`.
3. **Cross-User Private PII Read**: `user2` reading `/users/user1/private/profile` -> `PERMISSION_DENIED`.
4. **Cross-User Leaderboard Spoof**: `user2` writing `/leaderboard/user1` with `uid: 'user1'` -> `PERMISSION_DENIED`.
5. **UID Mismatch in Payload**: `user1` writing `/leaderboard/user1` with `uid: 'user2'` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection**: `user1` creating `/leaderboard/user1` with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
7. **Oversized Username / DoS String**: `user1` writing `username` of length 100 -> `PERMISSION_DENIED`.
8. **Invalid Email Pattern**: `user1` writing `email: "not-an-email"` to `/users/user1/private/profile` -> `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: `user1` creating `/leaderboard/user1` with backdated `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
10. **Immutable `createdAt` Mutation**: `user1` updating `/leaderboard/user1` while altering `createdAt` -> `PERMISSION_DENIED`.
11. **Negative or Float Score Poisoning**: `user1` writing `score: -500` or `score: 12.5` -> `PERMISSION_DENIED`.
12. **Path Variable Injection**: `user1` attempting `get` on `/leaderboard/invalid$id` -> `PERMISSION_DENIED`.
