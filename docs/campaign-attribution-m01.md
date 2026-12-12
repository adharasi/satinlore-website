# M01 website review
Paired reader runbook: https://github.com/adharasi/SatinLore/blob/review/m01-campaign-attribution/docs/campaign-attribution-m01.md
Notion acceptance: https://app.notion.com/p/431c108726e681c78cc6f4b7b917732b

Feature off unless CAMPAIGN_ATTRIBUTION_ENABLED=true. No deployment or spend in this review. Apply the additive 0011 D1 migration only after approval. Both origins must use paired compatible builds. The existing private ReaderAuthMailer service binding is extended for campaign token exchange, active consent and withdrawal; no public account lookup or raw token export. The consent registry is version 3 to prevent existing v2 choices silently granting a new purpose.

Entry paths: https://satinlore.com/?placement=ja01, https://satinlore.com/?placement=ttl01n, https://satinlore.com/c/ttl01s. Explicit placement, campaign or utm_campaign can name one allowlisted code; conflicting or unknown references do not qualify. Canonical website origin only. A tagged URL alone is not stored until analytics consent. Native form accept retains only the allowlisted code; rejection, GPC and recording-only choice return to bare home. Hero, mobile/header and controls CTA relay via first-party endpoint, only under feature flag. Opted-out and direct traffic continue to plain signup. No change to billing referral.

Place spend against actual UTC cohort dates, not the proposed marketing budget. Founder website metrics retain historical waitlist counts labelled separately; the new reader aggregate report is linked from admin. No account data or story data is returned.

Release acceptance: delayed-script mobile native consent, hero/header/short-link entry paths, sample open/close, verification and first intentional reader open, same account/reload retries, GPC/DNT, withdrawal, unknown/direct, existing account and QA diagnostics. Run on paired isolated builds before any production rollout. Record build and aggregate counts only, not personal details, raw token or story/device information. The migration is hand-authored; the journal and schema are updated, but validate Drizzle generation metadata in CI before future migrations.
