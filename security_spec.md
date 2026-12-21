# Security Specification — theHunter Challenge Wheel Multiplayer

## 1. Data Invariants
1. **Default Deny:** Every path not explicitly matched is denied for all reads and writes.
2. **Verified Identity:** Every write (`create`, `update`, `delete`) requires `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Zero PII:** Room and player documents NEVER store email, phone, address, or tokens — only public `displayName` (<= 40 chars).
4. **Master Gate & Relational Sync:**
   - Every `/bingoRooms/{roomId}/players/{playerUid}` operation requires the parent `/bingoRooms/{roomId}` document to exist (`existsAfter` on `create` to support atomic host creation batches; `exists` on `read`/`update`/`delete`).
   - Every `/rogueRooms/{roomId}/players/{playerUid}` operation follows the same Master Gate against `/rogueRooms/{roomId}`.
5. **Identity Ownership & Immutability:**
   - `hostUid`, `roomId`, `playerUid`, and `createdAt` are immutable after creation.
   - A player can only `create`, `update`, or `delete` their own `/players/{playerUid}` document (`playerUid == request.auth.uid`).
6. **Temporal Integrity:** `createdAt == request.time` on `create`; `updatedAt == request.time` on `create` and `update`.
7. **Strict Validation Blueprints:** Standalone `isValid[Entity]` helpers enforce `hasAll` + `hasOnly` keys, exact types, bounded numbers, enum values, and string `.size()` limits on both `create` and `update`.
8. **Terminal State Locking:** Once a room reaches `status == 'finished'`, no subsequent updates are allowed on the room document.
9. **Scoped List Queries:**
   - Root `/bingoRooms` and `/rogueRooms` allow `list` strictly for `resource.data.hostUid == request.auth.uid` (no global scraping).
   - Subcollection `players` allows `list` strictly when the caller is a verified member of that room (`exists(.../players/$(request.auth.uid))`).
10. **First-Winner Race Lock:** In Bingo rooms, a member can claim `winnerUid`, `winnerName`, `winnerTimeMs`, and transition `status` to `'finished'` only if `existing().winnerUid == ''` and `incoming().winnerUid == request.auth.uid`.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Identity Spoofing (Room Create):** Create `/bingoRooms/BNG-1001` with `hostUid: "victim_uid"` while authenticated as `attacker_uid` → MUST return `PERMISSION_DENIED`.
2. **Unverified Email Write:** Write to `/bingoRooms/BNG-1002` with `email_verified: false` → MUST return `PERMISSION_DENIED`.
3. **Ghost / Shadow Field Injection:** Create `/bingoRooms/BNG-1003` with extra field `isAdmin: true` → MUST return `PERMISSION_DENIED`.
4. **ID Poisoning (Oversized Path Variable):** Create `/bingoRooms/<200-char string>` → MUST return `PERMISSION_DENIED`.
5. **Orphaned Player Write:** Create `/bingoRooms/NON-EXIST/players/attacker_uid` without parent room → MUST return `PERMISSION_DENIED`.
6. **Cross-Player Sabotage:** Update `/bingoRooms/BNG-1001/players/victim_uid` as `attacker_uid` → MUST return `PERMISSION_DENIED`.
7. **Value Poisoning (Out-of-Range Count):** Update `/bingoRooms/BNG-1001/players/attacker_uid` with `checkedCount: 999` → MUST return `PERMISSION_DENIED`.
8. **Timestamp Forgery:** Create `/rogueRooms/RGL-2001` with client-supplied `createdAt: Timestamp(2020-01-01)` → MUST return `PERMISSION_DENIED`.
9. **Terminal State Bypass:** Update `/bingoRooms/BNG-1001` when `existing().status == 'finished'` to overwrite `winnerUid` → MUST return `PERMISSION_DENIED`.
10. **Blanket List Scraping:** Query `collection(db, 'bingoRooms')` without `where('hostUid', '==', uid)` → MUST return `PERMISSION_DENIED`.
11. **Non-Member Roster Peek:** Query `collection(db, 'rogueRooms/RGL-2001/players')` without having joined the room → MUST return `PERMISSION_DENIED`.
12. **Score Poisoning (Roguelike):** Update `/rogueRooms/RGL-2001/players/attacker_uid` with `score: "99999999"` (string) or `score: 99999999` (exceeds max 10,000,000) → MUST return `PERMISSION_DENIED`.
