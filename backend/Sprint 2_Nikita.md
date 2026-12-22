# DockPoint — Sprint 2 Contribution Report

**Contributor:** Nikita Prokhorov  
**Role:** Backend Developer  
**Project:** Delivery Slot Booking System  
**Checkpoint:** 03

## 1. Work Completed

Implemented and improved the core backend functionality of DockPoint using Node.js, Express.js and MySQL.

The backend supports user authentication, role-based access control, delivery slot availability, booking creation, booking history, cancellation and warehouse schedule management.

Implemented an individual booking details endpoint with ownership validation to prevent unauthorized access to other carriers' bookings.

## 2. Database Integration

Successfully connected the backend to a local MySQL database and verified booking creation, cancellation and rebooking.

Database transactions, row-level locking and unique constraints are used to prevent multiple active bookings for the same delivery slot.

Cancelled bookings remain in the booking history, allowing previously occupied slots to become available again.

## 3. Automated Testing

Extended the automated backend test suite using Jest and Supertest.

Verified booking concurrency using ten simultaneous service calls and ten simultaneous HTTP requests against a real MySQL database.

Only one booking request succeeded, while the remaining nine HTTP requests were rejected with HTTP 409 Conflict.

## 4. Test Results

| Metric | Result |
|---|---|
| Automated tests | 95 passed |
| Test suites | 11 passed |
| Statement coverage | 95.58% |
| Branch coverage | 89.62% |
| Function coverage | 96.55% |
| Line coverage | 96.55% |
| MySQL integration tests | Passed |
| Concurrent HTTP requests | 10 |
| Successful concurrent bookings | 1 |
| Rejected concurrent bookings | 9 |

## 5. Frontend Integration

Verified authentication, delivery slot availability, booking creation, booking history, cancellation and rebooking through the carrier interface.

Verified that the warehouse staff interface displays the delivery schedule, available slots, active bookings and carrier contact information.

## 6. XP Practices

Automated testing was used to verify business behavior and prevent regressions during backend development.

Continuous integration and peer review are part of the team's agreed development workflow.

## 7. Remaining Actions

Complete the remaining warehouse management integration checks, verify data persistence after an application restart, coordinate production configuration with DevOps, and complete the final pull request review.

## 8. Evidence

Repository: https://github.com/ZonaCZO/deliveryslot

Additional evidence:

- Backend test results and coverage report.
- MySQL integration test results.
- Screenshots of database records.
- Screenshots of frontend and backend integration.
- Relevant pull requests and review results.