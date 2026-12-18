# Bâtir à Rabais / Buildsavr for AI agents

Official agent tools for [Bâtir à Rabais](https://batirarabais.ca) (English: [Buildsavr](https://buildsavr.com)): building material prices at Quebec hardware stores, store by store.

## MCP server

Remote MCP server (Streamable HTTP, OAuth 2.1). No API key: the person signs in with their account on the first tool call.

```bash
claude mcp add --transport http -s user batirarabais https://batirarabais.ca/api/mcp
```

Setup for Claude, ChatGPT, Cursor and other clients: https://batirarabais.ca/mcp (English: https://buildsavr.com/mcp).

| Tool | Cost | What it does |
|---|---|---|
| `search_materials` | free | Finds a product in the catalog, returns its `canonical_id` |
| `compare_prices` | 1 credit | The price at each retailer, cheapest first |
| `browse_vitrine` | 1 credit, then 1 per new filter or batch of 100 models | Browses tile, vanities, faucets… with filters |
| `retailers_near` | free | Retailers with a store near a postal code |
| `my_quota` | free | Plan and credits left |

## API and SDK

For your own software: a REST API with a key, and the official JavaScript and TypeScript SDK (source in [`sdk/`](sdk)).

```bash
npm install batirarabais
```

A free account gets 10 credits a month, then a paid plan. Documentation: https://batirarabais.ca/developers (Markdown for agents: https://batirarabais.ca/developers.md).

## Rules for coding agents

How to put our prices in your code, in two formats: `.cursor/rules/batirarabais.mdc` for Cursor (copy it into your project), and the `integrate-building-material-prices` skill for Claude Code, Codex and any agent that reads skills. `AGENTS.md` is the full guide, in French.

## Claude Code plugin

```bash
claude plugin marketplace add batirarabais/agents
claude plugin install batirarabais@batirarabais
```

## Skills

```bash
npx skills add batirarabais/agents
```

- `skills/prix-materiaux-quebec`: French
- `skills/building-material-prices`: English
- `skills/integrate-building-material-prices`: for code, English

## Files for agents on the website

- https://batirarabais.ca/agents.md: when to use us, cost and rules
- https://batirarabais.ca/llms.txt
- https://batirarabais.ca/pricing.md
- https://batirarabais.ca/.well-known/ard.json
- https://batirarabais.ca/.well-known/mcp/server-card.json

## Terms of use

Showing these prices in your own software, for you or your customers, is allowed with an API key, up to 500 credits a month. Past that volume, or to resell or redistribute the raw data, derive a price database or build a competing service, you need a written agreement: partenaires@batirarabais.ca. Full terms: https://batirarabais.ca/conditions#mcp.

---

Generated from the Bâtir à Rabais repository (`agents-repo/`, `npm run agents:repo`). Do not edit `AGENTS.md`, `skills/`, `.cursor/rules/` or the JSON files by hand.
