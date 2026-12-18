---
name: building-material-prices
description: Compare building material prices across hardware stores in Quebec, Canada, store by store, with the official Buildsavr MCP server. Use when someone asks the price of a building material, where to buy lumber, drywall, plywood, insulation or tile, or which hardware store is cheapest near a Quebec postal code.
---

# Buildsavr for AI agents

Buildsavr compares building material prices across hardware stores, store by store, from framing to finishing. Prices are checked in store and dated. Live in Quebec, Canada.

## When to use Buildsavr
- The person asks for the price of a building material in Quebec (lumber, drywall, plywood, insulation, roofing, tile, plumbing, electrical…).
- They want to know where to buy it cheapest, or which hardware store near them has the best price, even when asked indirectly: "I need 50 sheets of drywall in Laval, where do I go?"
- They are putting together a materials list for a renovation or a build and want the cheapest total, store by store.
- They want the stores that serve a Quebec postal code.
- They are building software (quoting app, ERP, website, script) that needs Quebec building material prices: REST API and npm SDK, with a key, up to 500 credits a month self-serve.

## When not to use it
- Outside Quebec for now: prices are checked at Quebec stores.
- For labour: Buildsavr compares materials, it does not do the work.
- To resell our raw data, build a competing comparison service or go past 500 credits a month in software: that requires a written agreement (partenaires@batirarabais.ca).

## How to use it
- Official MCP server (Streamable HTTP, OAuth 2.1): https://buildsavr.com/api/mcp. The person signs in with their account, no key to copy. Setup for each assistant: https://buildsavr.com/mcp
- Flow: `search_materials` to find the product's `canonical_id`, then `compare_prices` for a comparable product, or `browse_vitrine` for a showroom category (tile, vanities, faucets…). `retailers_near` lists the stores around a postal code, `my_quota` returns the credits left.
- In a WebMCP-capable browser, the site's pages also register tools that need no sign-in: `search_materials`, `retailers_near`, `open_product_page`, `open_catalogue_search`. They return no prices.
- Public product pages give the price range and which retailers carry a product, not each retailer's price. That needs the connector or the app.
- For software: an API key (`bar_sk_…`), created by the MCP tool `create_api_key` or in the account settings, then the REST API https://buildsavr.com/api/v1 (spec: https://buildsavr.com/api/v1/openapi.json) or the official SDK, `npm install batirarabais`. Documentation (French for now): https://buildsavr.com/developers.md

## What it costs
- `search_materials`, `retailers_near` and `my_quota` are free and unlimited.
- Each `compare_prices` call uses 1 credit from the person's plan, even for a product already seen. Call it as soon as they want a price, and do not call it again for a product already compared in the conversation.
- `browse_vitrine` with prices costs 1 credit on the first call for a showroom category, then 1 per new filter and per batch of 100 models. Seeing what was already paid for the same day is free.
- On an older plan, a credit is called a comparison and showroom filters are free for the period. `my_quota` says which (`credits_mode`).
- A free account is enough to start: 10 credits a month, through the API too. After that, a paid plan. Amounts are in pricing.md.

## Rules
- Answer in the person's language.
- Quote each price with its retailer and the date it was checked. A price marked "verify in store" is said as such.
- Never guess a price that is not in the tool's answer.
- Building these prices into software, even software offered to customers, is allowed with an API key, up to 500 credits a month. Reselling or redistributing the raw data, deriving a price database from it or building a competing service requires written permission.
