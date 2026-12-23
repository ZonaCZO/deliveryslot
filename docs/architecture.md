# DockPoint — Architecture (Sprint 2)

## Product and scope

A small delivery appointment system for carriers and warehouse staff. The MVP supports one warehouse and one unloading bay, 60-minute slots, one active booking per slot, and carrier cancellation before the slot starts. User accounts are provisioned by administrators; no public registration is in scope.

## Deployment view

```mermaid
flowchart LR
    C[Carrier browser] --> F[React application · Netlify]
    W[Warehouse staff browser] --> F
    F -->|HTTPS REST · Bearer token| B[Express API · Railway]
    B -->|Private network · mysql2| D[(MySQL · Railway)]
    G[GitHub repository] --> CI[GitHub Actions checks]
    G -->|Production branch main| F
    G -->|Production branch main| B
    CI -.->|Review evidence / required checks if configured| G
```

The pilot is deployed independently of a developer's computer. Netlify builds Vite from `frontend`; Railway runs the Express process from `backend`. Railway's generated HTTPS endpoint is passed at build time as `VITE_API_URL`. `FRONTEND_ORIGIN` limits browser cross-origin access to the intended frontend origin. Database connections stay server-side; never expose database credentials to client builds.

The original plan mentioned Azure. The actual pilot uses Netlify and Railway. Record any instructor approval or requested migration in the review, rather than describing Azure deployment as completed.

## Application layers

```mermaid
flowchart TD
  UI[React pages and components] --> API[frontend/src/api.js]
  API --> Routes[Express API router]
  Routes --> Auth[Authentication and role policy]
  Routes --> V[Request validation]
  Routes --> Service[DeliveryService]
  Auth --> Users[mysqlUsers repository]
  Users --> Pool[MySQL connection pool]
  Service --> Pool
  Pool --> Tables[(users · delivery_slots · bookings)]
```

| Layer | Implementation | Responsibility |
|---|---|---|
| Presentation | `frontend/src/App.jsx`, `pages/`, `components/` | UI, session state, forms and notifications |
| Transport | `frontend/src/api.js`, `backend/src/routes/api.js` | HTTP methods, request/response contract and errors |
| Authentication | `backend/src/middleware/auth.js`, `db/users.js` | Verify session, resolve user identity and enforce roles |
| Domain/application service | `backend/src/services/delivery.js` | Slot availability, booking, cancellation and staff management |
| Persistence | `backend/src/db/pool.js`, `database/schema.sql` | MySQL connection, relationships and constraints |

## Data model and critical invariants

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : owns
    DELIVERY_SLOTS ||--o{ BOOKINGS : retains_history
    USERS {
        int id PK
        string email UK
        string password_hash
        string role
    }
    DELIVERY_SLOTS {
        int id PK
        datetime start_time_utc UK
        datetime end_time_utc
        string status
    }
    BOOKINGS {
        int id PK
        string booking_reference UK
        int carrier_user_id FK
        int slot_id FK
        string status
        int active_slot_id UK
    }
```

- Booking locks its slot inside a transaction, checks future/open state and active bookings, and inserts one reservation. The generated unique active-slot constraint provides an additional database-level safeguard against double booking.
- Cancellation locks the slot before the booking, validates ownership and cutoff, and changes status instead of deleting history. A cancelled slot can be booked again if still eligible.
- Staff changes are rejected for already-started or actively booked slots. Slot creation uses a MySQL named lock and interval-overlap check.
- Timestamps are stored in UTC and converted to Europe/Warsaw for display. The slot interval is an actual 60-minute duration; the date query uses Warsaw day boundaries.

## Decisions and trade-offs

| Decision | Alternative | Rationale and consequence |
|---|---|---|
| Modular monolith | Microservices | One team and a narrow domain; same database and one transaction avoid distributed consistency complexity. |
| MySQL | JSON-only persistence | Real transactions, constraints and durable booking history; requires schema initialization and DB setup. JSON remains local/demo-only. |
| REST | SOAP or direct DB from browser | Natural fit for the separate React UI; explicit role checks and response codes. No external integration requires SOAP. |
| Scrypt and opaque Bearer sessions | JWT | Avoid exposing password data and permit logout by revocation; current sessions are in memory and require one backend instance. |
| Netlify + Railway pilot | Azure | Actual pilot deployment already exists; lower setup effort for this MVP. Costs, availability and instructor requirements still need review. |
| Explicit schema provisioning | Automatic schema modifications at server startup | Prevent unintended schema changes; startup checks provide a clear error if tables are missing. |

## Quality and known limitations

- Unit/API tests, real MySQL integration tests, frontend API-client tests, lint and build are configured in the proposed GitHub Actions workflow.
- A single application instance is required by the current sessions and rate-limiter store. Do not claim horizontal scaling or high availability.
- One defined ingress proxy topology must be verified before trusting forwarded IP addresses. Set a positive `TRUST_PROXY_HOPS` only after that verification.
- No public registration, payments, GPS or multi-warehouse support.
- The deployment smoke script checks configuration and unauthenticated API availability; real authenticated booking tests are still required.

Related: [Context Map](context-map.md), [deployment checklist](deployment.md), [DevOps runbook](devops-runbook.md), [Checkpoint 03 evidence](checkpoint-03.md).
