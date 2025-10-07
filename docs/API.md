# API Reference

Base URL: depends on environment (e.g., `http://localhost:3000` in dev)

## Auth

### POST /api/auth/register
- Body: `{ "email": string, "password": string }`
- Responses:
  - 200: `{ ok: true, userId: string }`
  - 400: `{ error: "Invalid input" }`
  - 409: `{ error: "Email already registered" }`

### POST /api/auth/login
- Body: `{ "email": string, "password": string }`
- Sets `auth` cookie (HTTP-only)
- Responses:
  - 200: `{ ok: true }`
  - 400/401: `{ error: string }`

### POST /api/auth/logout
- Clears `auth` cookie
- Response: `200 { ok: true }`

## Vault (requires auth)

All endpoints require a valid `auth` cookie.

### GET /api/vault
- Returns latest items for current user
- 200: `{ items: Array<{ _id, ownerId, ciphertextB64, ivB64, saltB64, createdAt, updatedAt }> }`
- 401: `{ error: "Unauthorized" }`

### POST /api/vault
- Body: `{ ciphertextB64: string, ivB64: string, saltB64: string }`
- 200: `{ ok: true, id: string }`
- 400/401: `{ error: string }`

### PUT /api/vault
- Body: `{ id: string, ciphertextB64: string, ivB64: string, saltB64: string }`
- 200: `{ ok: true }`
- 400/401/404: `{ error: string }`

### DELETE /api/vault?id=ID
- 200: `{ ok: true }`
- 400/401/404: `{ error: string }`

## Health

### GET /api/health/db
- Returns `{ ok: true }` if DB connectivity is healthy.
