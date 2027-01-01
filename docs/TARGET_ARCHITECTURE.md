# Target Architecture

## Fixed decisions

1. Extend `common-library`; do not create parallel shared DTO, error, security, or event libraries.
2. Add a small **Job-Service** for durable cross-service job state and status/result metadata.
3. Reuse existing Kafka and the existing monolith in-memory adapter.
4. Add no new queue and no new cache for this migration.
5. Make `/api/v1` the canonical public REST namespace and retain legacy routes through compatibility adapters.
6. Introduce new persistent state only through explicit database migrations. No implicit schema creation is part of this plan.
7. Preserve both `expense-tracking-frontend` and `expense-tracker-mobile`.

## Logical topology

```mermaid
flowchart LR
  FE[React frontend] --> GW[Gateway or Monolith edge]
  MOB[Mobile React client] --> GW
  GW --> API[Canonical /api/v1 adapters]
  API --> S[Domain services]
  S --> C[common-library contracts/security]
  S --> K[Existing Kafka]
  S --> M[Existing in-memory monolith adapter]
  S --> J[Job-Service]
  J --> JD[(Explicit job-state migration)]
  S --> DB[(Existing domain databases)]
```

## Service boundaries

Domain ownership remains unchanged: User, Expense, Budget, Category, Bill, Payment Method, Friendship, Notification, Chat, Audit, Analytics, Search, Story, and Event services keep their current data and business logic. The Job-Service owns only job identity, owner, type, lifecycle state, progress, timestamps, idempotency key, error metadata, and result references/metadata. It must not become a generic domain database.

`common-library` gains the shared `JobStatus`/job contract, canonical API response/error contracts, security helpers, event contract additions, and client ports. Feign adapters are the distributed implementation; local adapters are the monolith implementation.

## Request flow

1. Client calls canonical `/api/v1` endpoint with JWT and idempotency key where a write or job can be retried.
2. Gateway or monolith adapter validates route and forwards the request without changing business semantics.
3. Domain service validates ownership/permissions and starts synchronous work or creates a Job-Service record.
4. Long-running work runs through the existing executor/Kafka path. Kafka is the cross-service transport; the monolith uses the existing in-memory adapter when Kafka is disabled.
5. Job status is persisted and read through Job-Service. Results remain in the owning domain/object store contract; the job record stores a bounded reference, not arbitrary unbounded payloads.

## Security and database controls

- Preserve JWT authentication, target-user permission checks, internal-service authentication and role checks.
- Never trust a client-supplied `userId` or `targetId` without the existing authorization path.
- Job reads must enforce job ownership or an explicit admin permission.
- Do not place JWTs, mail credentials, Excel contents, or sensitive report data in job records or Kafka payloads.
- Add migration scripts with indexes for owner, status, type and created time; define retention and cleanup before deployment.
- Treat shared-schema assumptions as a risk: verify transaction boundaries, foreign keys, locks and rollback behavior in both deployment modes.

## Migration rules

Canonical adapters may delegate to existing handlers during the transition. They must not fork business logic. New state is created only after an approved migration is applied and its rollback/forward-only policy is documented. Legacy paths remain until all evidence sources have migrated and a measured deprecation window has completed.
