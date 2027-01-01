# Regression Test Report

## Status

**Baseline captured on 2027-01-01, branch `release-9`.** Frontend baselines passed. The full backend baseline reached the existing user integration suite but exited non-zero on pre-existing/stale-classpath and H2 role/blob failures documented below. This is not a migration pass certification.

## Repository evidence

The repository contains unit/integration tests for user controllers/services, expense controller/service and Excel upload/progress, payment/budget Excel parsing, and end-to-end service tests. `Automation/` contains Cucumber API/UI suites, schemas, request templates and Playwright/Selenium engines. These assets establish test coverage exists; they do not establish that the current branch baseline passed.

## Baseline matrix

| Area | Test source/evidence | Baseline result | Migration result | Notes |
|---|---|---:|---:|---|
| Build: all Maven modules | `Expense-tracking-backend/pom.xml` and profiles | **FAIL (known baseline)** | **PENDING** | User integration failures: missing `com.jaya.common.error.ApiError`/`UserDTOBuilder` in forked runtime, H2 roles blob conversion, and assertions expecting 5xx for 403 |
| User/auth/MFA/OAuth | user-service controller/service tests, Automation auth suites | **PENDING** | **PENDING** | Verify JWT, OTP and MFA status codes |
| Expense CRUD/analytics | Expense controller/service/integration tests, frontend actions | **PENDING** | **PENDING** | Compare legacy and `/api/v1` fixtures |
| Budget/category/bill/payment | service tests and frontend/mobile APIs | **PENDING** | **PENDING** | Verify cross-service links and totals |
| Friendship/groups/sharing | Automation resources and both clients | **PENDING** | **PENDING** | Verify public/private access |
| Search/admin/audit/analytics/story/event | controllers, generated endpoint registries, admin UI | **PENDING** | **PENDING** | Verify role boundaries and Gateway precedence |
| Notifications/chat/realtime | WebSocket clients and service tests | **PENDING** | **PENDING** | Test reconnect and CORS independently |
| Excel imports | parser tests, upload flows, Automation | **PENDING** | **PENDING** | Include malformed, large, duplicate and partial files |
| Async jobs | `BulkProgressTracker` tests and Job-Service tests | **PASS (narrow)** | **PENDING** | Job-Service module tests run independently; restart/retry/replica gates remain |
| Export/email | report/email components and service tests | **PENDING** | **PENDING** | No duplicate send; provider failure classification |
| Feign/internal contracts | common-library clients and call sites | **PENDING** | **PENDING** | Verify no internal route is broken |
| Scheduled/Automation/Postman | scheduler, `Automation/`, backend Postman collection | **PENDING** | **PENDING** | Required before any route retirement |
| Security | JWT/common-library/security tests and manual matrix | **PENDING** | **PENDING** | Target-user, admin, job/report ownership |
| Database migrations | migration integration environment | **PENDING** | **PENDING** | New state only via explicit migration |

## Required comparison assertions

For each migrated endpoint, compare method/path resolution, auth requirements, request validation, status code, response shape, error shape, pagination, side effects, Kafka/in-memory events, database writes and audit/email behavior. For jobs, compare lifecycle transitions and result ownership after process restart.

## Test execution record

- Frontend legacy migration suite: 21 tests passed across 9 files.
- Frontend mobile migration suite: 23 tests passed across 9 files.
- Job-Service module tests: 7 tests passed across controller/service suites.
- Backend narrow command: `mvn -q -pl Job-Service -am test` (job unit/controller coverage).
- Backend full baseline command: `mvn -q test`; exit code 1 after 488,513 ms.

Record the following before changing any `PENDING` value:

- commit/branch and environment;
- command and profile;
- service mode (Gateway/microservices or monolith);
- database and infrastructure versions;
- test count, failures and skipped tests;
- links to logs/reports;
- known deviations and rollback decision.

Until those fields are populated by an actual run, this report must be read as an approved test plan with an unavailable baseline, not as a certification.
