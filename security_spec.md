# Security Specification & "Dirty Dozen" Payloads

## Data Invariants
1. **Authentication Requirement**: Only authenticated users are allowed to access and manipulate documents. No anonymous or public writes.
2. **Match Integrity**: Match updates or creations must specify a valid home and away team, ground, and timeslot.
3. **Incident Escalation**: Incident records must have a description and severity level.
4. **Volunteer Duty Allocation**: Reallocated volunteers must have a designated zone and non-null role.

## The "Dirty Dozen" Payloads (Exploit Scenarios)
1. **Unauthenticated Read Match**: Attempt to fetch match list without an active user session.
2. **Unauthenticated Create Match**: Attempt to schedule a match without credentials.
3. **Identity Spoofing in Incident**: Attempt to log an incident under another user's email address or authority.
4. **Privilege Escalation on Match**: Regular user trying to set terminal statuses or arbitrary custom parameters without validation.
5. **Malicious Long String Injection**: Injecting a 1MB string into the timeslot field.
6. **Ghost Field Injection in Match**: Trying to add non-whitelisted keys like `isAdminApproval: true` or `bypassed: true`.
7. **Negative or Invalid Capacity**: Specifying invalid structural bounds on properties.
8. **Malicious Volunteer Shift Deletion**: Standard user attempting to purge the entire roster.
9. **Out-of-Order Status Progression**: Changing a match status from 'Scheduled' to 'Finished' directly or trying to modify finished matches.
10. **PII Exposure / Unauthorized Read**: Standard users accessing Private User profile records.
11. **Relational Sync Bypass**: Writing a sub-collection event without verification of its parent state.
12. **Temporal Timestamp Falsification**: Specifying a future or ancient client-side timestamp instead of the server time.

## Verification Test Runner Plan
Using the Flat-config ESLint rules and rules testing, we ensure that:
- Any unauthorized list queries are rejected on the server side.
- Valid schema structures are fully enforced before permitting writes.
- `affectedKeys().hasOnly()` secures updates.
