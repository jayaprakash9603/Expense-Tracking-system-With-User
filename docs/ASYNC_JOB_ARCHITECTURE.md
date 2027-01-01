# Async Job Architecture

## Current state

Expense, Budget and Payment Method use service-local `BulkProgressTracker` instances. They create UUID job IDs, update progress from executor threads, and expose domain-specific polling routes. Expense tracked upload also stores parsed results in memory. This works for a single process but loses status/results on restart, is not shared across replicas, has no durable retry policy, and can expose inconsistent lifecycle behavior.

Observed routes include:

- Expense: `POST /api/expenses/add-multiple/tracked`, `GET .../add-multiple/progress/{jobId}`, `POST /api/expenses/upload/tracked`, and upload progress/result routes.
- Budget: `POST /api/budgets/add-multiple/tracked`, `GET .../add-multiple/progress/{jobId}`.
- Payment Method: `POST /api/payment-methods/add-multiple/tracked`, `GET .../add-multiple/progress/{jobId}`.

Frontend upload flows, mobile upload hooks, Automation tests, and Excel parser tests are consumers. These routes are not unused.

## Target decision

Add a small Job-Service for durable cross-service job state. Reuse existing Kafka for cross-service asynchronous work and the existing in-memory monolith adapter when Kafka is disabled. Do not add a new queue or cache.

## Job model

| Field | Rule |
|---|---|
| `jobId` | Stable UUID, server generated |
| `ownerId` | Authenticated owner; never accepted solely from the body |
| `jobType` | Bounded enum such as `EXPENSE_IMPORT`, `BUDGET_IMPORT`, `PAYMENT_IMPORT`, `REPORT_EXPORT`, `REPORT_EMAIL` |
| `status` | `QUEUED`, `RUNNING`, `COMPLETED`, `FAILED`, `CANCELLED`, `EXPIRED` |
| `progress` | Processed/total/percent and stage; monotonic where meaningful |
| `idempotencyKey` | Unique per owner/type/operation policy |
| timestamps | Created, started, updated, completed, expires |
| error | Safe code/message; no secrets or raw stack traces |
| resultRef | Bounded reference/metadata; result ownership remains with the domain |

## Flow

```mermaid
sequenceDiagram
  participant C as Client
  participant D as Domain service
  participant J as Job-Service
  participant K as Existing Kafka
  participant W as Worker/domain service
  C->>D: Start operation + idempotency key
  D->>J: Create job (owner, type)
  J-->>D: jobId, QUEUED
  D-->>C: 202 + jobId
  D->>K: Existing job event
  K->>W: Consume idempotently
  W->>J: RUNNING/progress/terminal state
  C->>J: GET job status
  J-->>C: Authorized status/result metadata
```

In monolith mode the event is routed by the existing in-memory adapter; the Job-Service port has a local implementation that persists to the monolith database. This is a deployment adapter, not a second job design.

## Delivery and failure semantics

- Kafka consumers must be idempotent using `jobId` plus operation identity.
- A worker may retry a transient failure; terminal failure is recorded with a safe error code.
- A crash after business commit but before status update is reconciled by idempotent completion handling.
- Job reads return `404` for unknown jobs and must not reveal whether another user’s job exists.
- Retention/cleanup marks old jobs `EXPIRED`; it must not delete domain records silently.
- Cancellation is cooperative and only exposed when the operation supports it.

## Migration

First add the Job-Service contract and explicit schema migration. Then dual-write status from existing trackers behind a feature flag, compare results, and migrate one job type at a time. Keep existing domain polling routes as adapters to Job-Service. Remove process-local trackers only after microservices, monolith, desktop, mobile, Automation, and restart/replica tests pass.

## Risks

Database risks include migration ordering, owner indexes, transaction visibility and cross-database consistency. Security risks include job ID guessing, cross-user reads, leaked report/file metadata, and forwarding JWTs into background logs. Do not store raw uploads, tokens, or mail credentials in the Job-Service.
