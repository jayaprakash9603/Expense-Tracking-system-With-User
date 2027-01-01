# Frontend Migration Plan

## Scope

Both clients are preserved:

- `expense-tracking-frontend`: React 18 SPA with generated endpoint registries, legacy Redux/actions/services, report/email pages, upload pages, and WebSocket clients.
- `expense-tracker-mobile`: Vite/React client with infrastructure API modules, upload hooks, demo handlers and generated route manifest.

The plan changes endpoint resolution and contracts incrementally. It does not remove legacy routes or assume a client is the only consumer.

## Phases

### Phase 0 — baseline and inventory

Freeze the generated endpoint manifests and capture request/response fixtures for auth, CRUD, reports, imports, email, sharing, chat and notifications. Map every caller in both clients, Automation/Postman, Feign and scheduled code. Record current errors, status codes, pagination, date formats and auth headers.

### Phase 1 — compatibility-aware API client

Add a canonical URL resolver that prefers `/api/v1` keys while retaining a legacy route mapping. Keep JWT interception, refresh behavior, multipart handling and WebSocket destinations unchanged. Do not change generated source files as part of this documentation task; implementation must follow the repository’s generation workflow.

### Phase 2 — low-risk reads

Migrate feature-by-feature reads: user/profile/preferences, categories, payment methods, budgets, bills, search, analytics, stories and shares. Compare response fixtures and error states. Preserve old route fallback only where explicitly configured; do not silently retry writes.

### Phase 3 — writes and domain links

Migrate expense, budget, category, bill, payment and sharing writes with idempotency where applicable. Verify optimistic UI, Redux updates, activity notifications, audit events and target-user permissions.

### Phase 4 — imports/jobs

Migrate desktop and mobile upload flows to canonical import starts and Job-Service status. Keep existing polling paths as compatibility adapters. Validate restart, duplicate-click, slow-worker, failed-row and unauthorized-job scenarios.

### Phase 5 — reports/email/realtime

Migrate report export/email screens to job-based operations. Preserve report preferences. Test notification, story and chat WebSocket connections independently from REST namespace changes.

### Phase 6 — retirement decision

Only after consumer evidence, telemetry and regression results are complete may a legacy route enter a deprecation window. Both clients must be tested from clean builds against Gateway and monolith.

## Consumer matrix

| Client area | Current consumers | Migration target | Main risk |
|---|---|---|---|
| Auth/profile/settings | `src/api/endpoints/user.generated.js`, auth pages, settings services/actions; mobile auth/settings | `/api/v1/auth`, `/users`, preferences | token/MFA regressions |
| Expenses/reports | expense registry, Redux actions, dashboard/report hooks, email pages | canonical expenses/reports/jobs | response and date semantics |
| Upload | `Upload.jsx`, bills upload, Excel download; mobile upload hooks | canonical imports + Job-Service | progress/result ownership |
| Budgets/categories/bills/payments | generated endpoints, feature actions/hooks; mobile APIs | versioned resource routes | linked totals and cache/state |
| Friends/groups/shares | generated sharing/friendship/group endpoints; mobile APIs/demo | versioned social routes | visibility leakage |
| Search/admin/analytics/story | generated endpoint registries and admin pages | versioned read/admin routes | role and query behavior |
| Chat/notifications | Redux actions and realtime providers; mobile realtime handlers | preserve realtime destinations | connection/CORS compatibility |

## Acceptance gates

- No generated-file hand edits; regenerate from the approved contract process.
- Desktop and mobile smoke tests pass for login, CRUD, upload, report, email, sharing, admin and realtime.
- Automation/Postman and Feign callers pass against legacy adapters and canonical routes.
- No cross-user job/report access; no duplicate write or duplicate email on retry.
- A rollback can switch endpoint resolution back to legacy without data migration reversal.
