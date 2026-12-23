# DockPoint — DevOps runbook (Netlify + Railway)

## A. Verify local changes and create a review branch

Run from the root of the repository on a clean working tree. Apply the supplied patch using `git apply --check` followed by `git apply`, inspect `git diff`, and create a feature-branch commit. Do not commit `.env`, passwords, tokens or local key files.

```powershell
cd backend
npm ci
npm test
npm audit
cd ../frontend
npm ci
npm run lint
npm test
npm run build
cd ..
```

For integration, set `RUN_MYSQL_TESTS=1` and point `.env` to a separate disposable MySQL test database with the schema installed. From `backend` run `npm run test:integration`. Never run it against the public pilot. The proposed CI performs this in an isolated MySQL service automatically.

```powershell
git status --short
git diff --check
git add -A
git commit -m "Improve Sprint 2 integration, deployment checks and documentation"
git push -u origin feature/sprint-2-complete
```

Open a pull request targeting `main` and request teammate review. Wait for required checks. A successful CI job alone does not prove that the deployed version is correct; compare commit identities. If branch protection is available, make the new quality jobs required before merge. Do not merge without the team's review agreement.

## B. Provision users and verify the private database

The production configuration must use the actual schema (for example `railway` if that is where the tables exist), not a guessed database name. In MySQL, verify `SELECT DATABASE();`, `SHOW TABLES;` and counts of the required records. Do not use the test seed for publicly accessible accounts.

Use a database account with privileges needed for application operations, not a root account for long-term service use. Only the administrator should provision schema and grants. Keep the public database proxy disabled unless explicitly needed for a controlled task. Do not disable auth or TLS checks to make the app connect.

With the Railway CLI linked to your project, connect to the running backend service:

```powershell
railway ssh --service deliveryslot
```

Inside the service's Linux shell, create a **dedicated** carrier account using the existing script. The CLI must connect to the backend rather than the MySQL container; the app's environment variables must already be configured.

```bash
# Run from the deployed backend directory. Choose a unique password of at least 12 characters.
read -r -s -p 'Carrier password: ' DOCKPOINT_USER_PASSWORD; printf '\n'
export DOCKPOINT_USER_PASSWORD
npm run user:set -- carrier@example.test carrier
unset DOCKPOINT_USER_PASSWORD

read -r -s -p 'Staff password: ' DOCKPOINT_USER_PASSWORD; printf '\n'
export DOCKPOINT_USER_PASSWORD
npm run user:set -- staff@example.test warehouse_staff
unset DOCKPOINT_USER_PASSWORD
```

Choose account emails unused in the pilot (the script upserts user accounts). Use a unique password per account, share privately with the authorized tester, and do not capture passwords on screenshots. If `read -s` is unsupported in the active shell, use Bash where available or provision locally through a secure private tunnel without exposing passwords in shell history. Acquire any required instructor/demo account permissions before public access.

Sign in as staff and add future slots through the UI. Do not add a real person's contact data for testing.

## C. Cloud deployment configuration

| Service | Setting |
|---|---|
| Netlify | Branch `main`; base `frontend`; `npm run build`; publish `dist` |
| Netlify | `VITE_API_URL=https://deliveryslot-production.up.railway.app` (full origin; rebuild after changes) |
| Railway API | Branch `main`; root `/backend`; start `npm start`; no build command that starts the server |
| Railway API | `DATA_MODE=mysql`; private DB connection variables; correct `DB_NAME`; platform `PORT` |
| Railway API | `FRONTEND_ORIGIN=https://delslotbook.netlify.app`; verified ingress `TRUST_PROXY_HOPS` only |
| Railway MySQL | Private host, existing schema and persistent volume; no DB passwords in Netlify |

Set Railway API health check path to `/health` when supported. Do not enable a database-native managed backup or paid feature without team approval. Keep known-good versions identifiable so a deployment can be rolled back through the provider's deployment history. Do not roll back a database by deleting its volume.

## D. Production read-only smoke test

From the repository root, run:

```powershell
node scripts/cloud-smoke.mjs https://delslotbook.netlify.app https://deliveryslot-production.up.railway.app
```

This checks frontend HTML/module reachability and whether the compiled entry asset contains the intended API origin, backend health in non-demo mode, browser CORS preflight and unauthenticated access rejection. It does not log in, send passwords, mutate data, or validate the complete carrier workflow.

If the build-origin check fails, check whether the frontend was rebuilt, `VITE_API_URL` includes `https://`, and whether the URL moved into a separate bundled chunk. Review the browser Network request before assuming a defect. If health fails, inspect Railway logs and `DB_NAME`; if CORS fails, compare exact origins and redeploy backend. The test stops short of guessing proxy trust settings.

Perform the authenticated QA scenarios separately using dedicated accounts and synthetic data; record actual results in [Checkpoint 03](checkpoint-03.md).

## E. Evidence to capture

- GitHub PR, commit ID and successful workflow jobs (backend tests, MySQL integration, frontend lint/test/build).
- Netlify production deployment state and matching commit.
- Railway backend deployment state, health result and redacted database tables; avoid showing Variables values.
- Smoke output and carrier/staff screenshots after a controlled demo.
- Link to [architecture](architecture.md), [Context Map](context-map.md), [deployment checklist](deployment.md) and [Checkpoint 03 evidence](checkpoint-03.md).

If a check fails, record failure and follow-up; do not label it PASS until it passes.
