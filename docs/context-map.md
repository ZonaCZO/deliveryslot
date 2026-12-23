# DockPoint — Domain Context Map

## Domain boundaries

The model below describes logical contexts inside a single modular monolith, not independent deployable services. It is intentionally small enough for the current project.

```mermaid
flowchart LR
    I[Identity & Access\nSupporting context] -->|Upstream identity: userId, role| S[Delivery Scheduling\nCore context]
    C[Carrier] -->|Browse, reserve, view, cancel| S
    W[Warehouse Staff] -->|Create, close, reopen, inspect| S
    S -->|Transactions and constraints| D[(Shared MySQL persistence)]
    I --> D
    U[React interface] -->|REST contracts| I
    U -->|REST contracts| S
```

## Context descriptions

| Context | Responsibility | Concepts | Implementation |
|---|---|---|---|
| Identity & Access | Authenticate and authorize the user | User, role, session, token | `middleware/auth.js`, `db/users.js`, login/logout routes |
| Delivery Scheduling | Coordinate slots and truck appointments | Warehouse, slot, booking, booking reference, slot state | `services/delivery.js`, carrier and staff endpoints |

Identity & Access is upstream for authenticated identity and the `carrier`/`warehouse_staff` authorization policy. Scheduling consumes that contract instead of trusting user IDs or roles supplied in client request bodies. The React UI consumes both contexts through REST, without direct database access.

Slots and bookings remain in the same core context because their invariants require an atomic allocation decision. Warehouse metadata is static for the single-warehouse MVP and does not justify a separate warehouse context or microservice.

## Ubiquitous language

| Term | Definition |
|---|---|
| Carrier | Account that books deliveries and manages its own reservations. |
| Warehouse Staff | Account that manages available delivery slots and views the schedule. |
| Warehouse | The one location represented in the MVP. |
| Unloading bay | The one physical unloading resource represented by the slot capacity. |
| Delivery slot | A 60-minute interval with open or closed operational state. |
| Available slot | Future open slot with no active booking. |
| Booking | Reservation by a carrier for a delivery slot. |
| Booking reference | Server-generated unique reservation identifier. |
| Active booking | Reservation that occupies a slot until cancelled. |
| Cancelled booking | Historical reservation that no longer occupies the slot. |
| Schedule | Staff view of slots and associated active bookings. |
| Session | Server-side authentication record associated with a Bearer token. |

## Domain invariants

1. A slot never has more than one active booking.
2. Only future open slots may be booked.
3. A carrier can only access and cancel its own bookings; foreign or nonexistent bookings return 404.
4. A booking cannot be cancelled at or after the slot start time.
5. Cancelling preserves history. Rebooking is allowed only if the slot is still available.
6. Staff-only slot management checks the authenticated role and rejects invalid intervals, overlaps and changes that would disrupt active bookings.

This Context Map is a proposed documentation artifact for the team to review, not a claim that independently deployed services exist.
