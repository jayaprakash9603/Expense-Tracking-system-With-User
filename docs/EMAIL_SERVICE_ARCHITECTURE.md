# Email Service Architecture

## Current state

Email behavior is distributed across user, expense, budget, bill, payment, friendship, notification and other modules. The repository contains `EmailService` implementations, `JavaMailSender` dependencies/configuration, email-log persistence, report preferences, and many Expense report-email routes. Expense also has a consolidated `POST /api/expenses/reports/email` dispatcher alongside legacy specialized `/email` routes.

Email is a side effect and a data-disclosure boundary. Existing frontend report/email components, preferences, Automation/Postman requests, scheduled work and service-to-service calls must be treated as consumers.

## Target architecture

The migration standardizes an email request contract through `common-library` and a small orchestration boundary, while preserving domain ownership of report data:

1. Caller authenticates and passes an allowed report scope/filter.
2. Owning domain validates access and creates a durable `REPORT_EMAIL` job.
3. Existing Kafka carries the operation event; monolith uses the existing in-memory adapter.
4. Worker renders the report through the owning service, sends through the configured mail adapter, and updates Job-Service.
5. Email log records safe metadata and delivery outcome; secrets and raw report contents are excluded.

No new queue or cache is introduced. A separate mail-provider service is not required for this plan; the existing mail implementation remains an adapter behind the shared contract.

## Canonical request

Target: `POST /api/v1/expense-reports/email` (and equivalent domain report resources only where required).

```json
{
  "scope": "CURRENT_MONTH",
  "filters": {
    "from": "2027-01-01",
    "to": "2027-01-31",
    "paymentMethod": "Card"
  },
  "format": "xlsx",
  "recipient": "verified-user@example.test",
  "idempotencyKey": "client-generated-key"
}
```

Response: `202` with `jobId`; status and safe delivery metadata are read through Job-Service. The server derives the effective user and permitted data scope from JWT and existing permission checks.

## Compatibility inventory

| Existing family | Consumer/dependency | Target action | Risk |
|---|---|---|---|
| Expense `/current-month/email`, `/last-month/email`, `/by-month/email`, `/all/email` | Desktop reports/email pages, mobile report flows where present | Adapter to canonical scope | data scope drift |
| Expense `/{type}/{paymentMethod}/email`, date/gain/loss/payment/amount/search email routes | Legacy UI/actions, Automation/Postman | Adapter with equivalent filters | authorization and query mismatch |
| Expense `/monthly-summary/{year}/{month}/email`, `/yearly-summary/email`, `/between-dates/email` | Report preferences and report layouts | Adapter to date scope | timezone and large attachment |
| Expense `/reports/email` | Newer consolidated caller | Canonicalize and retain as compatibility alias during transition | duplicate side effects |
| User/budget/bill/payment/friendship email services | Service-level mail calls and scheduled reminders | Keep provider adapters; standardize job/error/log contract | inconsistent retries and auditability |

## Security and reliability

- Allow recipients only according to product policy; do not let a caller send another user’s report by changing a query parameter.
- Validate report scope against ownership and friendship/share permissions.
- Never log JWTs, SMTP credentials, full email addresses where masking is required, or report contents.
- Use idempotency to avoid duplicate sends after client retries or worker redelivery.
- Retry transient provider failures with bounded backoff; classify permanent address/policy failures.
- Record correlation/job ID, template/version, safe recipient hash or masked address, provider result, and timestamps.
- Define attachment size/time limits and cleanup policy.

## Database and migration risks

Existing email-log tables and report-history tables may have different ownership, retention and schema assumptions. New job metadata requires an explicit migration and index plan. Backfill is not assumed. Rollout must verify transactional behavior between report generation, job status and email log so a crash does not falsely report delivery.
