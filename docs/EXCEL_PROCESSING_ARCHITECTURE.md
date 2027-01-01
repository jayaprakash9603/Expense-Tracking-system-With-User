# Excel Processing Architecture

## Current state

Excel functionality exists in Expense (`ExcelService` and `ExpenseExcelParser`), Budget (`BudgetExcelParser`), and Payment Method (`PaymentMethodExcelParser`). Controllers expose multipart import routes, tracked imports, parsed-result polling, and Excel report downloads. The desktop upload/report components, mobile upload hooks, Automation payloads, and parser tests are consumers.

Current processing mixes multipart request handling, parsing, validation, persistence, progress updates, and sometimes report/email orchestration. Tracked status uses process-local `BulkProgressTracker` in three services.

## Target pipeline

```mermaid
flowchart LR
  C[Desktop or mobile client] --> A[Canonical import endpoint]
  A --> J[Job-Service: create job]
  A --> S[Owning domain service]
  S --> P[Shared parser/validation contracts in common-library]
  P --> W[Existing executor or Kafka worker]
  W --> D[(Owning domain database)]
  W --> J
  C --> Q[Canonical job status/result]
```

The target is a contract and orchestration standard, not a new storage platform. Reuse existing file handling and Kafka/in-memory adapters. Job-Service stores metadata and bounded result references; it does not become an upload blob store.

## Processing stages

1. Authenticate caller and resolve target user through existing permission checks.
2. Validate file type, size, workbook structure, sheet names, row limits and required columns before expensive processing.
3. Create a durable job with owner, type, idempotency key and schema version.
4. Parse using a service-owned parser with shared validation/error contracts.
5. Normalize values: dates/time zones, decimal amounts, currency, category/payment identifiers and text limits.
6. Validate row-level data and report safe row errors. Do not log full rows containing personal or financial data.
7. Persist in bounded batches with transaction policy documented per domain.
8. Publish existing domain events only after the domain write policy permits it; consumers remain idempotent.
9. Update Job-Service progress and terminal status.
10. Return a bounded summary and a result reference; never return unbounded workbook contents.

## Endpoint and consumer matrix

| Domain | Current import routes | Canonical target | Request/response | Dependencies | Risk |
|---|---|---|---|---|---|
| Expense | `/api/expenses/upload`, `/upload/tracked`, `/add-multiple`, `/add-multiple/tracked` | `POST /api/v1/expenses/imports` plus `/api/v1/jobs/{id}` | Multipart start returns `202`/job; result is summary or validated rows | User, Category, Budget, Payment, Excel parser, Kafka | duplicate writes, memory pressure, partial batches |
| Budget | `/api/budgets/import/excel`, `/add-multiple/tracked` | `POST /api/v1/budgets/imports` | Same job contract; domain summary | User, Expense, parser, Kafka | budget/expense link consistency |
| Payment | `/api/payment-methods/import/excel`, `/add-multiple/tracked` | `POST /api/v1/payment-methods/imports` | Same job contract; saved/skipped counts | User, Expense, parser, Kafka | duplicate payment methods |
| Reports | Expense Excel report routes | `POST /api/v1/expense-reports/exports` | Job-based file reference with authorization | report queries, mail if requested | large queries and data leakage |

## Security, database and operational risks

- Enforce authenticated ownership for upload, progress, result, export and download.
- Reject path traversal, macros where unsupported, oversized compressed workbooks and unsafe formulas.
- Do not trust spreadsheet formulas or embedded links; treat all cell values as untrusted input.
- Use explicit migrations for any import staging or deduplication state; no new tables are assumed by this documentation.
- Define duplicate policy (idempotency key, source row identifier, or domain natural key) before enabling retries.
- Bound memory, row count, batch size and execution time. Record metrics without sensitive values.

## Compatibility

Existing routes stay live as adapters to the canonical import/job implementation. A route is removable only after both frontends, Automation/Postman, parser tests, and all service-to-service callers are migrated and verified in monolith and microservices modes.
