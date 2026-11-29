# BOLA / IDOR Vulnerability Remediation

A cybersecurity application security project demonstrating remediation of Broken Object Level Authorization (BOLA), also known as Insecure Direct Object Reference (IDOR), using Next.js, TypeScript, JWT authentication, and automated testing.

## Project Overview

This project demonstrates how an attacker could attempt to access another user's records by changing an object ID in an API request.

The application implements server-side authentication and object-level authorization to ensure that users can access only records belonging to their own accounts.

## Vulnerability Addressed

**Broken Object Level Authorization (BOLA / IDOR)**

An insecure API may allow an authenticated user to access another user's private information by modifying a record ID.

### Security Improvements

- JWT-based authentication.
- Server-side token verification.
- Authorization checks for every requested record.
- Ownership verification using the authenticated user's ID.
- HTTP 401 responses for missing or invalid authentication.
- HTTP 404 responses for records that are unavailable to the requesting user.
- `Cache-Control: no-store` on successful record responses.

## Technology Stack

- Next.js 16
- TypeScript
- Node.js
- JWT (`jose`)
- bcryptjs
- Zod
- Vitest
- Git and GitHub

## Project Structure

```text
datheon-appsec-internship/
│
├── app/
│   └── api/
│       ├── auth/
│       │   └── login/
│       │       └── route.ts
│       └── users/
│           └── [id]/
│               └── route.ts
│
├── src/
│   └── lib/
│       ├── auth.ts
│       └── demo-data.ts
│
├── tests/
│   ├── idor.test.ts
│   └── idor-route.test.ts
│
├── .env.local
├── package.json
└── README.md
```

## How Authorization Works

1. The user logs in using their email and password.
2. The server verifies the password.
3. A JWT is generated for the authenticated user.
4. The client sends the JWT in the Authorization header.
5. The server verifies the JWT.
6. The server checks whether the requested record belongs to the authenticated user.
7. Access is granted only when the ownership check succeeds.

### API Security Responses

| Scenario | HTTP Status |
|---|---:|
| Missing authentication token | 401 |
| Invalid or expired token | 401 |
| Access to own record | 200 |
| Access to another user's record | 404 |
| Non-existent record | 404 |

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/komalgavade504-bot/datheon-appsec-internship.git
cd datheon-appsec-internship
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root.

Configure these variables locally:

```env
JWT_SECRET=your_long_random_secret
DEMO_USER_A_PASSWORD_HASH=your_base64_encoded_bcrypt_hash
DEMO_USER_B_PASSWORD_HASH=your_base64_encoded_bcrypt_hash
```

Use valid bcrypt password hashes encoded in Base64 for the two demo users. Never commit real secrets, passwords, or hashes to GitHub.

### 4. Start the application

```bash
npm run dev
```

Open:

http://localhost:3000

## API Endpoints

### Login

```http
POST /api/auth/login
```

Authenticates a user and returns a JWT.

### Get Student Record

```http
GET /api/users/{id}
```

Requires a valid JWT in the Authorization header.

Example:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The API checks whether the authenticated user owns the requested record before returning its data.

## Automated Testing

This project uses Vitest for automated security testing.

Run the tests:

```bash
npm test
```

### Test Coverage

**Unit Tests**
- Access to the user's own record.
- Prevention of cross-user record access.
- Verification of record ownership.
- Rejection of nonexistent records.

**API Route Tests**
- Missing authentication token.
- Invalid authentication token.
- Authorized access.
- Unauthorized cross-user access.
- Nonexistent record access.


### Current Test Results

- Test files passed: 2
- Total tests passed: 12
- Failed tests: 0

**Unit tests (5):**
- Access to the user's own record.
- Prevention of cross-user record access.
- Verification of record ownership.
- Rejection of nonexistent records.

**API route tests (7):**
- Missing authentication token.
- Invalid authentication token.
- Expired authentication token.
- Komal accessing her own record.
- Rahul accessing his own record.
- Prevention of cross-user access.
- Nonexistent record access.

## Production Build

Verify the production build:

```bash
npm run build
```

The project production build completed successfully during development.

## Project Limitations

This is an educational demonstration using in-memory sample student records. It is not a production-ready application or a complete security audit.

A production deployment would require persistent database integration, additional security testing, secure token storage and broader authorization coverage.

## Author

**Komal Gavade**

GitHub: https://github.com/komalgavade504-bot

Project: [DATHEON AppSec Internship](https://github.com/komalgavade504-bot/datheon-appsec-internship)
