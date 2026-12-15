# CUTTING staging API (not deployed)
The browser uses user-scoped credentials; devices use separate 256-bit bearer tokens. Six-digit codes expire after five minutes, are single-use, and require a random pairing ID plus at most five guesses. Only synthetic simulator data is enabled by default. No firmware or Edge Impulse model is included.

## Local verification
Use Node 22+ and Wrangler. Install Wrangler in a local development environment; pin a reviewed version before CI deployment. Replace the placeholder D1 ID only in an untracked local config or staging configuration.
- From worker/: `npx wrangler d1 migrations apply DB --local`
- Generate a random 32-byte user token with a trusted local password generator; calculate its SHA-256 hex hash locally. Insert a test user with that hash using local D1 SQL (never commit token or hash).
- `npx wrangler dev`
- From root, set CUTTING_USER_TOKEN locally and run `node scripts/simulate-device.mjs`.
- Run `node --test tests/sync-api.test.mjs` (Node 22+; SQLite adapter, not Workers runtime).

## Remote deployment gate
Create a separate staging D1 database and record its actual UUID. Set APP_ORIGIN to the exact authorized web origin. Provision a test user via secure administrative tooling. Apply the migration to the staging database, then deploy the Worker with authorized Wrangler credentials. Do not enable ALLOW_DEVICE or production ingestion until runtime tests, account lifecycle, monitoring, rate limits, privacy review and safe mock-motion hardware verification pass. Do not commit credentials, local Wrangler state, or production secrets. No automatic production deployment is configured.
