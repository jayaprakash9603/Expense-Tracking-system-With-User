# Codebase Discovery

## Scope and evidence

This is a documentation-only discovery for the approved API-standardization and job-migration plan. It is based on the checked-in source, Maven modules, Gateway routes, generated frontend endpoint registries, Automation assets, and existing architecture documentation. It does not assert runtime traffic or usage that the repository cannot prove.

The repository currently supports two deployment modes:

- **Microservices:** Gateway on `8080`, Eureka, domain services, Kafka, Redis, and MySQL.
- **Monolith:** one JVM on `8080`, one database, Feign-compatible local adapters, and optional Kafka/Redis.

The repository contains two client applications that must remain supported: `expense-tracking-frontend` (React SPA) and `expense-tracker-mobile` (Vite/React client and demo runtime).

## Service and module inventory

| Module/service | Current responsibility | Evidence of API or integration surface |
|---|---|---|
| `common-library` | Shared DTOs, errors, security, Feign contracts, Kafka/event and local adapters | Used by domain modules; target extension point |
| `user-service` | Auth, users, MFA/OAuth, roles, admin, preferences, deletion | `/auth/**`, `/api/user/**`, `/api/admin/**`, `/api/roles/**`, internal user routes |
| `Expense-Service` | Expense CRUD, analytics, Excel import/export, report history, email, settings, bulk jobs | `/api/expenses/**`, `/api/settings/**`, `/daily-summary/**`, `/api/investment/**`, `/api/bulk/**` |
| `Budget-Service` | Budgets, reports, expense links, Excel import, tracked bulk import | `/api/budgets/**` |
| `Category-Service` | Category CRUD and internal category contracts | `/api/categories/**` |
| `Bill-Service` | Bill CRUD, reminders, reports and imports | `/api/bills/**` |
| `Payment-method-Service` | Payment methods, reports, Excel import, tracked bulk import | `/api/payment-methods/**` |
| `FriendShip-Service` | Friends, activities, groups and shares | `/api/friendships/**`, `/api/activities/**`, `/api/groups/**`, `/api/shares/**` |
| `Notification-Service` | Notifications, preferences and WebSocket delivery | `/api/notifications/**`, `/api/notification-preferences/**` |
| `Chat-Service` | Chat and presence | `/api/chats/**`, `/chat/**`, WebSocket/STOMP/Socket.IO surfaces |
| `Audit-Service` | Audit logs and admin reports | `/api/audit-logs/**`, `/audit-logs/**`, `/api/admin/audit-logs/**`, `/api/admin/reports/**` |
| `AnalyticsService` | Analytics queries and summaries | `/api/analytics/**` |
| `Search-Service` | Universal search and keyboard shortcuts | `/api/search/**`, `/api/shortcuts/**` |
| `Story-Service` | Stories and admin story management | `/api/stories/**`, `/api/admin/stories/**`, `/ws-stories/**` |
| `Event-Service` | Event management | `/api/events/**` |
| `Gateway` | Routing, CORS/rate limiting and edge API compatibility | `Gateway/src/main/resources/application.yaml` |
| `eureka-server` | Service discovery in microservices mode | Eureka registration |
| `monolithic-service` | Single-JVM composition and local adapter wiring | Monolith Maven profile |
| `Automation` | Cucumber/RestAssured/Playwright/Selenium API and UI tests | Request templates, schemas and feature suites |

## Controller endpoint inventory

The following is the source-level inventory by controller base path. Individual methods are intentionally grouped where a controller has a very large legacy surface; the canonical migration document defines how every listed route is handled. Paths shown as `internal` are service-to-service contracts, not public UI contracts.

| Service | Controllers and endpoint families |
|---|---|
| User | `AuthController`: `/auth` (signin, signup, OTP, password reset, refresh, email checks); `MfaController`: `/auth/mfa`; `OAuth2Controller`: `/auth/oauth2`; `UserController`: `/api/user`; `RoleController`: `/api/roles`; `AdminController`: `/api/admin`; `AdminAnalyticsController`: `/api/admin/analytics`; preference controllers: `/api/user/{dashboard,expense,budget,category,bill,payment,friendship}-report-preferences`; deletion controllers: `/api/user/me/deletion-request`, `/api/admin/users/{userId}/deletion-request`; internal controllers: `/api/internal/users` |
| Expense | `ExpenseController`: `/api/expenses` (create/copy/read/update/delete, date/category/payment/name/summary analytics, reports/history, Excel/export/email, internal bill/budget contracts, tracked bulk upload); `UserSettingsController`: `/api/settings`; `DailySummaryController`: `/daily-summary`; `InvestmentController`: `/api/investment`; `BulkExpenseBudgetController`: `/api/bulk`; `EmailLogController`: `/email-logs`; `ProducerController`: `/kafka`; `MomentumController`: `/api/expenses` |
| Budget | `BudgetController`: `/api/budgets` (CRUD, reports, filtering, expense links, Excel import, tracked bulk import, internal save/get/user, reconciliation) |
| Category | `CategoryController`: `/api/categories` (CRUD, search/unused, bulk/import and internal service contracts) |
| Bill | `BillController`: `/api/bills` (CRUD, reports, reminders, import and internal contracts) |
| Payment | `PaymentMethodController`: `/api/payment-methods` (CRUD, search, names, unused, Excel import, tracked bulk import, internal contracts) |
| Friendship | `FriendshipController`: `/api/friendships`; `FriendActivityController`: `/api/activities`; `GroupController`: `/api/groups`; `ShareController`: `/api/shares`; internal Feign contracts include access checks and profile visibility |
| Notification | `NotificationController`: `/api/notifications`; `NotificationPreferencesController`: `/api/notification-preferences`; WebSocket notification delivery |
| Chat | `ChatController`: `/api/chats`; `PresenceController`: `/api/chats/presence`; `/chat/**` compatibility route and real-time endpoints |
| Audit | `AuditExpenseController`: `/api`; `AdminAuditController`: `/api/admin/audit-logs`; `AdminReportsController`: `/api/admin/reports` |
| Analytics | `AnalyticsController`: `/api/analytics` |
| Search | `SearchController`: `/api/search`; `KeyboardShortcutController`: `/api/shortcuts` |
| Story | `StoryController`: `/api/stories`; `AdminStoryController`: `/api/admin/stories`; `/ws-stories/**` |
| Event | `EventController`: `/api/events` |
| Shared/Gateway | Feature config controllers expose `/api/config`; Gateway forwards the route families above |

## Dependency and consumer evidence

- **Feign:** `common-library` defines shared client abstractions; service-local Feign declarations include expense-to-user/budget/category/payment/friendship clients and friendship-to-user/profile visibility clients. Any route with an `internal` segment is presumed consumed until Feign references and call sites are migrated and verified.
- **Scheduled:** `user-service` contains `DeletionScheduler`; scheduled account-deletion behavior is a consumer of deletion/job state even when no frontend route exists.
- **Automation:** `Automation/` contains request templates, schemas, feature suites, API clients and UI flows. `Expense-tracking-backend/postman-collection.json` is also a compatibility consumer.
- **Frontend:** generated endpoint registries under `expense-tracking-frontend/src/api/endpoints/`, legacy Redux/service/actions, and mobile infrastructure APIs consume route families. Both clients remain in scope.
- **Async/event:** Kafka producers/listeners, notification/story/audit consumers, outbox/deletion listeners, and the monolith `InMemoryEventRouter` consume event contracts.

## Current-state risks

1. Most public paths are `/api/...` without `/v1`; auth paths are `/auth/...`; operational and legacy paths also exist.
2. Expense reporting has many specialized email/export routes plus a consolidated `/api/expenses/reports/email` handler.
3. Expense, Budget and Payment Method each have a process-local `BulkProgressTracker`; job state and parsed results are lost on restart and are not shared across instances.
4. Excel parsing, persistence, email, and report orchestration are distributed across domain services with inconsistent response envelopes.
5. The monolith must not be treated as an HTTP-only copy: Feign calls are replaced by local implementations and events can use in-memory adapters.
6. Database schemas and ownership are not yet a single migration history. New state therefore requires an explicit migration, rollout, and rollback decision.

## Discovery limits

No claim in this document means an endpoint is unused. Usage must be confirmed through Feign call sites, scheduled code, Automation/Postman assets, both frontend clients, and runtime telemetry before deprecation.
