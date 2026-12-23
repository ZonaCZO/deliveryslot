# DockPoint deployment checklist

Current pilot uses Netlify (frontend) and Railway (Node.js and MySQL). This differs from the original Azure plan; record the reason and instructor agreement in the Sprint 2 review if needed.

## Initialize the database

- Select the real cloud MySQL service (not localhost). Create the tables using `database/schema.sql` once. The existing SQL file creates/selects `deliveryslot`; if the cloud schema is named `railway`, execute only the table-creation statements in that selected schema, or deliberately create `deliveryslot` and grant the application account access.
- Confirm `SELECT DATABASE(); SHOW TABLES;` returns the intended database with users, delivery_slots and bookings.
- Do not use the test seed on the public deployment. Create unique carrier and warehouse_staff accounts using `npm run user:set` from the backend with the correct environment. Set DOCKPOINT_USER_PASSWORD securely for the command and clear it afterward. Add future slots through the staff UI.
- Use a separate least-privilege app database account (SELECT/INSERT/UPDATE on the relevant tables; schema changes require a separate administrator). Keep the database private. For MySQL RSA authentication use a trusted server public key or verified TLS; do not enable unverified public-key retrieval.
- The backend checks that the three required tables are accessible before opening its HTTP listener. It does not silently create or modify a production schema.

## Railway

- Deploy the repository's backend directory with `npm start`; leave build command unset.
- Set DATA_MODE=mysql. DB_HOST, DB_PORT, DB_USER and DB_PASSWORD must match the private MySQL service/account; DB_NAME must match the schema initialized above.
- Set FRONTEND_ORIGIN to `https://delslotbook.netlify.app`. Use the platform PORT.
- The login rate limiter uses the Express client IP. TRUST_PROXY_HOPS defaults to 0; set a positive value only after verifying the trusted proxy chain and testing that different clients have separate limits and spoofed forwarded addresses cannot bypass the limiter. Do not set global trust blindly. A single backend instance is required by the current in-memory session implementation.
- Generate the HTTPS API domain. After deploying, GET /health should return status ok. The route checks DB connectivity, not all business flows.

## Netlify

- Base directory: frontend; build command: npm run build; publish directory: dist.
- Set VITE_API_URL to the full backend HTTPS origin, e.g. https://deliveryslot-production.up.railway.app, with no /health or extra /api path when using Railway directly. Do not put database credentials here.
- Trigger a fresh build after changing the variable. Use production only for production testing; preview environments should have their own DB/API if they need write access.

## QA smoke checklist

1. Verify frontend loads, GET /health returns 200, and the login request goes to the Railway HTTPS origin.
2. With dedicated test accounts and synthetic data, sign in as staff, create a future slot, close/reopen it.
3. Sign in as carrier, book that slot, see reference and My Bookings, cancel and confirm the slot can be rebooked.
4. Verify another carrier cannot read/cancel the booking (404), staff-only endpoints reject carriers (403), and failed login returns the documented errors.
5. Run concurrency tests only against an isolated test database. Attach CI run and QA evidence; never include bearer tokens or passwords.

GitHub Actions runs checks before review. Protect main with required checks if available to prevent merging failures; Netlify/Railway autodeploy settings are configured separately. Do not claim production smoke tests passed until they actually have been performed.

For exact CLI steps and read-only smoke checks, see [DevOps runbook](devops-runbook.md). Record actual results in [Checkpoint 03 evidence](checkpoint-03.md).
