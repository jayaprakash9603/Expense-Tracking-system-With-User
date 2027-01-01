# API Standardization

## Objective

Standardize public REST contracts without breaking existing clients, Feign callers, scheduled processes, Automation/Postman, or either frontend. The common-library `ApiEnvelope<T>`, durable jobs, domain `/api/v1` facades, and `/api/v1/emails` submission endpoint are implemented. Legacy routes remain as compatibility adapters.

## Namespace policy

| Contract | Canonical target | Compatibility |
|---|---|---|
| Public REST | `/api/v1/{resource}` | Existing `/api/...` routes remain as adapters |
| Authentication | `/api/v1/auth/...` | Existing `/auth/...` remains |
| Internal service calls | Explicit internal client contract, versioned independently | Existing `/internal` paths remain until Feign migration |
| WebSocket | Existing notification/chat/story destinations | No namespace change until client/broker compatibility tests pass |
| Job operations | `/api/v1/jobs/{jobId}` plus domain-specific start endpoints | Existing progress/result polling paths remain |

## Response contract

New canonical endpoints return the common-library `ApiEnvelope<T>` shape:

```json
{
  "success": true,
  "data": {},
  "message": "Expense created",
  "timestamp": "2027-01-01T00:00:00Z",
  "traceId": "..."
}
```

Errors use `ApiError` with `errorCode`, `message`, `status`, `path`, `serviceName`, `timestamp`, `traceId`, and field-level validation details where applicable. Legacy adapters preserve their current response shape until the owning consumer has migrated.

## HTTP and validation rules

- `GET` reads return `200`; create returns `201`; accepted async start returns `202`; delete returns `204` where the legacy contract permits; validation `400`; unauthenticated `401`; forbidden `403`; missing resource `404`; conflict/idempotency `409`; rate limit `429`.
- Request bodies use Bean Validation and `@Valid`.
- Collection reads use consistent `page`, `size`, `sort`, and filter semantics. Existing specialized report filters are mapped to the canonical query model only after response comparisons.
- Date/time values use ISO-8601 with an explicit timezone or documented date-only semantics.
- Monetary values use a documented decimal representation and currency; no floating-point ambiguity is introduced.
- All new endpoints receive SpringDoc `@Operation` and `@ApiResponse` annotations with request/response examples.

## Endpoint inventory and consumer matrix

| Domain | Canonical resource families | Current compatibility families | Dependencies | Frontend/actions | Risk |
|---|---|---|---|---|---|
| Auth/users | `/api/v1/auth`, `/api/v1/users`, `/api/v1/roles` | `/auth/**`, `/api/user/**`, `/api/roles/**`, `/api/admin/**` | JWT, MFA, OAuth, user DB, internal callers | `user.generated.js`, auth pages, mobile auth API, Automation | Critical security boundary |
| Expenses | `/api/v1/expenses`, `/api/v1/expense-reports`, `/api/v1/jobs` | `/api/expenses/**`, `/daily-summary/**`, `/api/investment/**`, `/api/bulk/**` | User, Budget, Category, Payment, Bill, Kafka, Excel, mail | expense generated/actions, reports, upload pages, mobile expense/upload API | Very large legacy surface |
| Budgets | `/api/v1/budgets` and job/import resources | `/api/budgets/**` | User, Expense, Excel, Kafka | budget generated/actions, upload flows, mobile budget API | Link consistency |
| Categories | `/api/v1/categories` | `/api/categories/**` | User, Expense, Kafka | category generated/actions, mobile API | Shared references |
| Bills | `/api/v1/bills` | `/api/bills/**` | User, Expense, reminders, Excel | bill generated/actions, upload/report flows, mobile API | Reminder side effects |
| Payments | `/api/v1/payment-methods` | `/api/payment-methods/**` | User, Expense, Excel, mail, Kafka | payment generated/actions, upload/report flows, mobile API | Import and ownership |
| Social/sharing | `/api/v1/friendships`, `/groups`, `/activities`, `/shares` | matching `/api/**` families | User, Expense, profile visibility, Kafka | friendship/group/sharing registries and mobile APIs | Access leakage |
| Notifications/chat/story | `/api/v1/notifications`, `/chats`, `/stories` | existing REST, WebSocket and `/chat/**` aliases | Kafka, Redis where currently used, WebSocket clients | notification/chat/story actions and mobile handlers | Realtime compatibility |
| Search/analytics/audit/events | `/api/v1/search`, `/analytics`, `/audit-logs`, `/events` | existing `/api/**`, `/audit-logs/**` | domain Feign clients, Kafka, admin roles | generated registries, admin/report hooks, Automation | query and admin policy |

## Compatibility adapter rules

Adapters must preserve method, auth requirements, status behavior, request coercion, response shape, side effects, and event publication. They must emit deprecation telemetry and have contract tests. A legacy path can be removed only after Feign, scheduled, Automation/Postman, desktop, mobile, and runtime consumers are migrated and verified.

## Database and security risks

Changing URLs does not migrate database ownership. New response models must not expose entities or internal identifiers accidentally. Route aliases can widen authorization if Gateway precedence or controller annotations differ; test both Gateway and monolith. Report and email routes may disclose data through target-user parameters; re-run ownership tests for every adapter.
