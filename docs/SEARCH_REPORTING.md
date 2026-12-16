# DoPop search and play

Google Search Console measures appearances and clicks in Google Search. Faro records browser events. The two sources have different reporting windows, privacy controls and definitions.

## Search coverage

The domain property is `sc-domain:dopop.fun`. Submit [the production sitemap](https://www.dopop.fun/sitemap.xml) after a route change. Google controls discovery, crawling and indexing. Only count a URL as indexed when inspection returns PASS. The property performance report includes URLs outside the current sitemap. It can take days for search data to settle.

## Daily reporting

The Vercel cron route runs once per day in production. It denies requests without the matching bearer secret. Set the following as sensitive production environment variables for pocket-pause and redeploy. Keep them out of source, previews, client scripts and chat.

| Setting | Source |
|---|---|
| `CRON_SECRET` | A new random secret of at least 32 bytes. Vercel supplies the authorization header. |
| `GSC_SERVICE_ACCOUNT_JSON` | Service account JSON from a Google Cloud project with Search Console API enabled. Grant read access to the verified domain property and ensure URL Inspection is permitted. The function requests the read-only scope. |
| `GRAFANA_OTLP_INSTANCE_ID` | Numeric instance ID from the Grafana Cloud OpenTelemetry connection page in US Central 0. |
| `GRAFANA_OTLP_TOKEN` | A separate stack-scoped token with metrics:write permission. The public Faro endpoint cannot authorize this request. |

The job reads property totals for 28 complete days ending three days ago in Pacific time. It checks up to 150 sitemap URLs with five concurrent workers. It sends aggregate gauges to Grafana Cloud over OTLP. It never exports individual queries, visitor identifiers or page inspection records. Missing impression data suppresses position and CTR. Incomplete inspections report a failure count and omit the indexed gauge. A successful job returns HTTP 204. A partial scan or upstream failure returns 502. An authorized call without all settings returns 503. Unauthorized calls return 404.

## Dashboard

Import [search-dashboard.json](search-dashboard.json) into Grafana. Select the stack's Prometheus and Faro Loki data sources. Check the last report time and inspection errors before interpreting indexed URLs. The top panels require a daily export within 36 hours. The lower panels use the existing Faro app name `dopop` and logfmt fields. Verify the event and Web Vitals fields against a live record in Explore if the stack uses different labels.

Faro groups landing sources into a short allowlist. It discards the raw referrer in the custom event. Browsers and DoPop's no-referrer policy can hide the source of a navigation, including internal links. Direct or unknown therefore includes unclassified traffic. Use the search-only panel for referral counts. Guide clicks and game starts are independent counts. No per-person attribution is attempted.

## Release checks

Run `node scripts/test_search_report.cjs` for the offline mock integration. Run `python3 scripts/build.py`, then serve `python3 scripts/preview.py` and run `node scripts/test_guide_routes.cjs` with the same Playwright configuration as the existing browser tests. Refresh individual sharing images by passing game IDs to `node scripts/capture_cards.cjs` against the local preview. Social images are excluded from the offline download.
