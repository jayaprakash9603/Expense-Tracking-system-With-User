# Migration Checklist

This checklist covers documentation-approved work only. Code, schema and deployment changes require separate implementation approvals.

## Discovery and governance

- [x] Confirm the controller/Gateway inventory in `CODEBASE_DISCOVERY.md` and `endpoint-inventory.json`.
- [ ] For every candidate legacy route, check Feign callers, scheduled code, Automation, Postman, desktop frontend, mobile frontend and runtime telemetry.
- [ ] Assign an owner and compatibility end date for each adapter.
- [ ] Do not label an endpoint unused from static inspection alone.
- [ ] Preserve both frontend applications and all realtime destinations.

## Fixed architecture decisions

- [x] Extend `common-library` with versioned envelopes, pagination, context, Excel/email primitives and job SPI.
- [x] Add the small Job-Service for durable cross-service job state.
- [ ] Reuse existing Kafka.
- [ ] Reuse the existing in-memory monolith adapter.
- [ ] Add no new queue or cache.
- [x] Use `/api/v1` as canonical and retain legacy routes as adapters.
- [x] Add unified v1 creation facades for expenses, categories, budgets, payment methods, and bills.
- [x] Add unified `/api/v1/emails` submission with AUTO/SYNC/ASYNC processing.
- [ ] Add new state only through explicit migrations.

## API contract

- [ ] Define canonical request/response/error schemas and examples.
- [ ] Add OpenAPI annotations to every new/changed endpoint.
- [ ] Verify status codes, validation, pagination, date/time and monetary semantics.
- [ ] Preserve legacy response shapes until consumers migrate.
- [ ] Add contract tests for canonical and compatibility routes.
- [ ] Re-test Gateway route ordering and monolith adapter behavior.

## Job migration

- [ ] Approve Job-Service ownership and bounded job model.
- [ ] Write and review explicit database migration, indexes, retention and rollback/forward-only policy.
- [ ] Implement owner authorization and idempotency.
- [ ] Migrate Expense, Budget and Payment import jobs one at a time.
- [ ] Migrate report export/email jobs after import stability.
- [ ] Test retries, duplicate delivery, restart, replica reads, failure, expiration and cancellation.
- [ ] Remove process-local trackers only after evidence gates pass.

## Excel and email

- [ ] Validate file type, size, sheets, rows and cell input safely.
- [ ] Define duplicate and partial-batch behavior.
- [ ] Keep raw uploads and secrets out of job/event/log records.
- [ ] Map all legacy report-email routes to the canonical scope contract.
- [ ] Test authorization, recipient policy, idempotency, attachment limits and provider failures.
- [ ] Verify email logs and report history are consistent after crashes.

## Frontends and consumers

- [ ] Migrate desktop endpoint resolution without hand-editing generated source.
- [ ] Migrate mobile API modules, upload hooks and demo route manifest.
- [ ] Run Automation API and UI suites plus Postman requests.
- [ ] Compile/check every Feign client and scheduled task.
- [ ] Capture telemetry for legacy adapter calls.
- [ ] Publish deprecation and rollback instructions before removal.

## Release gates

- [ ] Monolith build and smoke tests pass.
- [ ] Microservices/Gateway build and smoke tests pass.
- [ ] Database migration has been applied in a disposable environment and rolled back or forward-recovered as designed.
- [ ] Security review covers JWT, target-user access, internal auth, job ownership and report/email disclosure.
- [ ] Regression report is updated with actual results; pending placeholders are not converted to “pass” without evidence.
