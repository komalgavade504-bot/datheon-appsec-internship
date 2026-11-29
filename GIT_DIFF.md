
# BOLA / IDOR Remediation – Git Diff Summary

## Objective
Prevent Broken Object Level Authorization (BOLA), also known as Insecure Direct Object Reference (IDOR), in the student record API.

## 1. Authentication
**File:** `src/lib/auth.ts`

- Implemented JWT creation and verification using jose.
- Restricted token verification to HS256.
- Configured token expiration to 15 minutes.
- Added handling for invalid and expired tokens.

## 2. Login API
**File:** `app/api/auth/login/route.ts`

- Added input validation using Zod.
- Added password hash verification using bcrypt.
- Generated JWT after successful authentication.

## 3. Object-Level Authorization
**File:** `app/api/users/[id]/route.ts`

- Added Bearer token authentication.
- Verified the JWT before accessing student records.
- Extracted the authenticated user ID from the token.
- Checked record ownership on the server.
- Prevented users from accessing records owned by other users.
- Returned 401 for missing or invalid authentication.
- Returned 404 for inaccessible or nonexistent records.


## 4. Automated Security Tests

**Files:**
- `tests/idor.test.ts`
- `tests/idor-route.test.ts`

### Unit Tests (5)
- Access to the user's own record.
- Prevention of cross-user record access.
- Verification of record ownership.
- Rejection of nonexistent records.

### API Route Tests (7)
- Missing authentication token.
- Invalid authentication token.
- Expired authentication token.
- Komal accessing her own record.
- Rahul accessing his own record.
- Prevention of cross-user access.
- Nonexistent record access.

## 5. Verification

Commands executed:

```bash
npm test
npm run build
```

Results:
- 2 test files passed.
- 12 automated tests passed.
- 0 test failures.
- Production build previously completed successfully.


Test scenarios:
- Access to the user's own record.
- Prevention of cross-user record access.
- Missing authentication token.
- Invalid authentication token.
- Nonexistent record access.

## 5. Verification

Commands:
```bash
npm test
npm run build
```

Results:
- 2 test files passed.
- 10 tests passed.
- Production build successful.

## 6. Limitations

This is an educational demonstration using in-memory sample records. It is not a production-ready database application.

## Repository

https://github.com/komalgavade504-bot/datheon-appsec-internship
