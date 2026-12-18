# GA4 Analytics as Code (IaC)

This directory stores the declarative Google Analytics 4 (GA4) configuration for the wedding invitation site and an idempotent reconciler script powered by the **Google Analytics Admin API (`v1beta`)**.

## Files

- [`ga4-config.json`](ga4-config.json): Source-of-truth definition for Data Retention (`14 months`), Custom Dimensions (`USER` and `EVENT` scopes), Custom Metrics, and Key Events (Conversions) aligned 1:1 with [`src/lib/analytics.ts`](../src/lib/analytics.ts).
- [`apply-ga4-config.mjs`](apply-ga4-config.mjs): Zero-dependency Node.js reconciler supporting offline schema validation, `--dry-run` planning, and idempotent applies.

## Validate Locally (Offline)

```bash
node analytics/apply-ga4-config.mjs --validate
```

## Plan & Apply Against GA4 (`G-8EJX9L8S6K`)

1. Find your **numeric Property ID** in **GA4 → Admin → Property → Property details** (e.g., `123456789` — different from `G-8EJX9L8S6K`).
2. Create a Google Cloud Service Account with the **Google Analytics Admin API** enabled and grant its email **Editor** access on the GA4 property (**GA4 → Admin → Property → Property access management**).
3. Run a dry-run plan or apply:

```bash
export GA4_PROPERTY_ID=123456789
export GA4_SERVICE_ACCOUNT_JSON=/path/to/service-account.json

# Preview changes without modifying GA4
node analytics/apply-ga4-config.mjs --dry-run

# Reconcile GA4 property to match ga4-config.json
node analytics/apply-ga4-config.mjs
```

## Automated GitHub Actions Workflow

See [`.github/workflows/ga4-iac.yml`](../.github/workflows/ga4-iac.yml). Add `GA4_PROPERTY_ID` (Repository Variable) and `GA4_SERVICE_ACCOUNT_JSON` (Repository Secret) to plan/apply directly from GitHub Actions.
