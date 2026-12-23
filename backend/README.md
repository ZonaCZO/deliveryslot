# DockPoint — Backend API

## Technology Stack

- Node.js
- Express.js
- MySQL
- Jest
- Supertest

## Authentication

Protected endpoints require a Bearer access token.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/login` | Authenticate a user |
| POST | `/auth/logout` | Revoke the current session |
| GET | `/auth/me` | Retrieve the authenticated user |

## Carrier API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/warehouses` | Retrieve warehouses |
| GET | `/warehouses/:id` | Retrieve warehouse details |
| GET | `/slots?date=YYYY-MM-DD` | Retrieve available delivery slots |
| POST | `/bookings` | Create a booking |
| GET | `/bookings/my` | Retrieve the carrier's booking history |
| GET | `/bookings/:id` | Retrieve an individual booking |
| PATCH | `/bookings/:id/cancel` | Cancel a booking |

## Warehouse Staff API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/staff/schedule?date=YYYY-MM-DD` | Retrieve the warehouse schedule |
| POST | `/staff/slots` | Create a delivery slot |
| PATCH | `/staff/slots/:id/close` | Close an available slot |
| PATCH | `/staff/slots/:id/reopen` | Reopen a closed slot |

## Business Rules

- Each delivery slot lasts 60 minutes.
- Each slot accommodates one truck.
- Only future and open slots can be booked.
- A delivery slot cannot have multiple active bookings.
- Carriers can access and cancel only their own bookings.
- Bookings cannot be cancelled after the slot has started.
- Cancelled bookings remain in the booking history.
- Warehouse staff cannot close slots with active bookings.
- Delivery slots cannot overlap.
- Warehouse management functions require the warehouse staff role.

## Security

- Scrypt password hashing.
- Bearer token authentication.
- Role-based access control.
- Parameterized SQL queries.
- Request validation.
- Login rate limiting.
- Transaction-based booking protection.
- Database-level unique constraints.

## Known Limitations

Authentication sessions are stored in server memory and are lost after an application restart. The current implementation is intended for a single backend instance.

The JSON demonstration mode does not provide permanent booking persistence. MySQL mode is required for persistent application data.

## Running the Backend

```bash
npm ci
npm start
```

Configure the environment variables using `.env.example`.

## Running Tests

```bash
npm test
npm run test:coverage
```

Real MySQL integration tests require an isolated MySQL database and the `RUN_MYSQL_TESTS=1` environment variable.

```bash
npm run test:integration
```

## MySQL Setup

1. Create the database using `database/schema.sql`.
2. Apply `database/seed.sql` only to a disposable local/test database. It creates known demo accounts and tomorrow's UTC slots. Never apply it to a public deployment.
3. Configure the `.env` file using `.env.example`.
4. Set `DATA_MODE=mysql`.

## Creating Demo Accounts

Run the following PowerShell commands from the backend directory:

```powershell
$env:DOCKPOINT_USER_PASSWORD = "CarrierDemo123!"
npm run user:set -- carrier@test.com carrier

$env:DOCKPOINT_USER_PASSWORD = "CarrierDemo456!"
npm run user:set -- carrier2@test.com carrier

$env:DOCKPOINT_USER_PASSWORD = "StaffDemo123!"
npm run user:set -- staff@test.com warehouse_staff

Remove-Item Env:DOCKPOINT_USER_PASSWORD
```

These accounts are intended for local testing only. For a hosted instance, use distinct accounts and unique passwords via the same command; never put passwords in a commit, issue, or log.


See [deployment checklist](../docs/deployment.md) for hosted MySQL configuration and verification.

### Carrier self-registration

`POST /auth/register` accepts JSON with `email` and `password` (12–128 characters).
Success returns HTTP 201 and `{ "user": { "id": 1, "email": "carrier@example.com", "role": "carrier" } }`.
The server fixes the role to `carrier`; staff accounts are provisioned separately.
An existing address returns 409, invalid input returns 400, and excessive attempts return 429.
Registration uses the existing users table and scrypt hashes; in JSON demo mode accounts are in memory
and disappear when the backend restarts. After registering, sign in through `POST /auth/login`.
