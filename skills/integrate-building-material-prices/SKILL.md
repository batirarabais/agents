---
name: integrate-building-material-prices
description: Building material prices in Quebec, Canada (lumber, drywall, plywood, insulation, tile) in your own code, with the official Bâtir à Rabais API and SDK. Use when an app, website, script, ERP or quoting tool needs a construction material price, a materials list total or an estimate.
---

# Building material prices in Quebec: Bâtir à Rabais

- Install the official SDK: `npm install batirarabais`. Other languages: REST API, https://batirarabais.ca/api/v1/openapi.json. To try a price from the terminal: `npx batirarabais search "gypse 1/2"`, then `npx batirarabais prices <canonical_id>`.
- The key (`bar_sk_…`) goes in the `BATIRARABAIS_API_KEY` environment variable. The MCP tool `create_api_key` creates one (server: https://batirarabais.ca/api/mcp).
- Server-side only. The API refuses calls from a browser: call it from an API route or a server function, never from a page.
- Two steps: `searchMaterials({ query })` is free and returns a `canonical_id`, then `comparePrices({ canonical_id })` returns the price at each retailer for 1 credit. A result with `type: 'vitrine'` goes to `browseVitrine()` instead.
- A free account gets 10 credits a month, then a paid plan. Each `comparePrices()` call uses a credit: to retry, pass the same `{ idempotencyKey }` (a UUID) so the API replays its answer for free.
- On `quota_exceeded`, stop and tell the person. Never fill in a price of your own.
- Show the retailer and `observed_at` next to each price, say so when `to_verify_in_store` is true, and keep the purchase `url` as is.
- Allowed: showing prices in your own software, for you or your customers, up to 500 credits a month. Not without a written agreement: reselling raw data, a derived price database, a competing comparison service.

Documentation: https://batirarabais.ca/developers.md
