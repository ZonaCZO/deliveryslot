# Checkpoint 03 — Sprint 2 evidence record (working draft)

**Course:** Software Development Methodologies
**Project:** DockPoint — Delivery Slot Booking System
**Repository:** https://github.com/ZonaCZO/deliveryslot
**Board:** [Add verified Trello board link]
**Sprint review date:** [Record actual date]
**Reviewed repository version:** [Insert actual commit SHA or tag]
**Pilot frontend:** https://delslotbook.netlify.app
**Pilot API:** https://deliveryslot-production.up.railway.app

## Sprint goal and scope

The working Sprint 2 goal is to deliver the integrated carrier and warehouse-staff journeys, verify MySQL concurrency and authorization rules, and establish repeatable deployment and testing. Confirm this against the team's actual sprint goal and selected backlog before submission.

## Status and evidence

| Item | Status as documented in the project | Evidence to attach before submission |
|---|---|---|
| Carrier booking, history and cancellation | Implemented in source | Issue/PR, QA walkthrough and test run |
| Staff slot creation, close/reopen and schedule | Implemented in source | Issue/PR, QA walkthrough |
| Double-booking protection | Transactions and unique constraint implemented; earlier local tests reported passing | Current isolated MySQL CI run with 1 success, 9 conflicts, 0 server errors and 1 active booking |
| Login, role checks and ownership | Implemented; proposed JSON/MySQL alignment included in patch | Current Jest result and QA negative cases |
| Netlify frontend | Published deployment shown during setup | Actual deploy URL, commit and published status |
| Railway API and MySQL | Services and tables shown during setup; successful end-to-end operation not independently verified | Deploy log, selected database name and redacted table list, smoke output |
| CI/CD | Previous SQL-focused workflow ran successfully; expanded workflow proposed | PR with new workflow; actual successful checks and matching SHA |
| Security and dependencies | Audit previously reported clean by developer | Fresh `npm audit`, proxy validation and QA notes |
| Architecture and Context Map | Draft documents provided | Team review or approved PR |
| User feedback and retrospective | Not supplied | Actual stakeholder feedback, dated backlog change, retrospective owner and follow-up metric |

## Traceability (complete with real links)

| Story | Acceptance evidence | Issue | PR / commit | Test run |
|---|---|---|---|---|
| Carrier books an available slot | 201, unique reference; competing request 409 | [link] | [link] | [link] |
| Carrier views/cancels own booking | History retained; eligible slot available again; foreign booking 404 | [link] | [link] | [link] |
| Staff manages delivery slots | Create, close and reopen; reject overlap/booked slot changes | [link] | [link] | [link] |
| Cloud delivery | API health, correct CORS, frontend calls public HTTPS API | [link] | [link] | [link] |
| Automated quality checks | Unit/API, MySQL, frontend tests, build and lint | [link] | [link] | [link] |

## Demo walkthrough

1. Show frontend and backend deployment versions, then run `node scripts/cloud-smoke.mjs` with the actual frontend and API origins.
2. Sign in with a dedicated warehouse staff account; create a future slot and demonstrate close/reopen.
3. Sign in as a dedicated carrier; reserve the slot, view its reference/history and cancel.
4. Demonstrate the automated isolated concurrency and ownership test results. Do not run destructive tests against the live database.
5. Show the review feedback, backlog changes, incomplete work and the next retrospective improvement.

## Contribution account (verify before submission)

- **Nikita — Backend and additional DevOps work:** implementation/debugging of backend behavior and automated tests; provisioned and configured Netlify frontend, Railway backend and cloud MySQL during the setup discussed. Record concrete PR, commit, configuration and evidence links. Attribute only work actually performed, and distinguish assisted/generated material from verified personal work according to the instructor's rules.
- **Mykhail — DevOps:** [Record actual individual work/review and concrete links; do not attribute work already performed by Nikita.]
- **Anastasiya — Frontend:** [Record actual implemented/reviewed work and links.]
- **Irina — QA:** [Record actual test execution, findings, retesting and links.]

## Review and retrospective (complete together)

- Demonstrated stories: [actual list]
- Incomplete stories and reasons: [actual list]
- Stakeholder feedback: [actual feedback and date]
- Backlog changes: [item, date, old/new priority, reason]
- Keep: [team decision]
- Impediment: [team decision]
- Improvement experiment: [measurable action, owner, due or review point]
- Evaluation: [observed outcome at next iteration]

## Reproduction and references

See [architecture](architecture.md), [Context Map](context-map.md), [deployment checklist](deployment.md) and [DevOps runbook](devops-runbook.md). Use actual GitHub PR/CI links and the official platform documentation. Do not include passwords, tokens, private keys or personal test data in this record.

**Submission warning:** This is a working evidence template. Replace placeholders, validate all reported outcomes, and obtain team/instructor confirmation where required. It does not claim that pending checks or meetings have been completed.
