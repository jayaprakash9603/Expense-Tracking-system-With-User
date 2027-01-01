# Duplicate Endpoint Analysis

## Method

This analysis compares controller mappings, Gateway predicates, generated frontend endpoint registries, Feign declarations, Automation/Postman assets, and both frontend clients. “Duplicate” means overlapping behavior or route intent, not merely similar words. An endpoint is not classified as removable from source inspection alone.

## Duplicate and overlap groups

| Group | Current routes/controllers | Request/response/dependency/frontend evidence | Risk and disposition |
|---|---|---|---|
| Expense create/save | `/api/expenses/add-expense`, `/api/expenses/save`, `/api/expenses/expenses/save`, `/api/expenses/internal/save-single`; `ExpenseController` | Expense DTO/entity variants; activity events; internal bill-service contract; legacy Redux/actions and generated expense endpoints | High: authorization, duplicate writes and event duplication. Define one canonical create contract and preserve adapters until all consumers migrate. |
| Expense collection reads | `/api/expenses`, `/api/expenses/fetch-expenses`, `/fetch-expenses-paginated`, `/UserDTO/{userId}`, `/all...` variants | User/expense Feign, dashboard/report hooks, mobile expense API, Automation fixtures | High: pagination and visibility semantics differ. Keep explicit canonical list/detail/report operations; route old forms through adapters. |
| Bulk imports | Expense `/add-multiple`, `/add-multiple/tracked`, `/upload`, `/upload/tracked`; Budget and Payment `/add-multiple/tracked`, `/import/excel` | Multipart Excel parser, per-service `BulkProgressTracker`, frontend upload flows, mobile `useBulkSaveJob`, tests | Critical: process-local state and restart loss. Migrate to durable Job Service; preserve polling routes. |
| Excel report/export | Expense `/generate-excel-report`, `/current-month/excel`, report/email variants | `ExcelService`, report hooks, `ExcelDownload`, email flows | High: large files, authorization, memory and duplicate generation. Canonicalize as report job/export contract while preserving downloads. |
| Email report routes | Many `/email` suffix routes under Expense plus `/api/expenses/reports/email` | `EmailService`, `JavaMailSender`, frontend `ExpenseEmail`, `ExpensesEmail`, report layouts, user preferences | Critical: side effects and repeated implementations. Make consolidated request the canonical API; old routes become compatibility adapters with identical authorization. |
| Expense analytics totals | `/summary-expenses`, `/monthly-summary`, `/yearly-summary`, `/between-dates`, `/total*`, `/payment-method*`, `/current-month/*`, `/by-month`, `/trend`, `/cumulative`, `/cashflow` | Dashboard/report hooks, generated endpoints and legacy actions | High: overlapping filters and response shapes. Standardize query model and envelope; do not merge until response compatibility is tested. |
| User lookup | `/api/user/email` and `/api/user/by-email`; `/auth/user/{userId}` and `/auth/{userId}` | Frontend generated registry plus Feign user client and Automation | Medium/high: auth boundary ambiguity. Canonicalize under `/api/v1/users`; retain aliases with explicit security policy. |
| Preferences | Five report preference controllers plus dashboard preferences | Frontend report hooks and user preference service | Medium: repeated CRUD shape and persistence ownership. Share DTO/response contracts through common-library; keep resource-specific routes as adapters. |
| Audit paths | `/api/audit-logs/**`, `/audit-logs/**`, `/api/admin/audit-logs/**`, `/api/admin/reports/**`; Audit controllers | Gateway has separate predicates; admin frontend and Automation | High: authorization and route precedence. Canonical admin audit/report paths; preserve legacy aliases and test Gateway ordering. |
| Feature config | Gateway and common-library feature controllers both expose `/api/config` | Frontend feature flag actions/config client | Medium: deployment-mode ambiguity. Define one edge contract and an internal adapter; verify monolith and Gateway behavior. |
| Chat paths | `/api/chats/**` and `/chat/**` | Chat controller, Gateway predicate, frontend chat actions and WebSocket clients | High: HTTP/WebSocket route and CORS differences. Preserve both until client and broker compatibility is proven. |

## Current versus target

**Current:** route families are domain-driven but not versioned, some behavior is duplicated, response envelopes vary, and compatibility is encoded in Gateway predicates and controller aliases.

**Target:** `/api/v1` is the canonical public REST namespace. Existing `/api/...`, `/auth/...`, `/daily-summary/...`, `/api/bulk/...`, report/email, and chat aliases remain supported through thin adapters. Internal service contracts are versioned separately and never exposed as public UI contracts.

## Required evidence before removal

For every candidate alias, record:

- controller and Gateway mapping;
- Feign interface and all call sites;
- scheduled/background caller;
- Automation request/template/schema and Postman request;
- desktop frontend and mobile frontend callers;
- runtime telemetry or a documented reason telemetry is unavailable;
- request/response examples and dependency/event effects.

No endpoint in this document is declared unused. Removal requires an explicit migration, consumer sign-off, compatibility tests, and a release note.
