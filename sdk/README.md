# batirarabais

Official SDK for the [Bâtir à Rabais](https://batirarabais.ca) API: building material prices at Quebec hardware stores, store by store. Lumber, drywall, plywood, insulation, roofing, tile, plumbing, electrical. Prices are dated.

*[En français plus bas.](#en-français)*

```bash
npm install batirarabais
```

```js
import { BatirARabais } from 'batirarabais';

const bar = new BatirARabais(); // reads BATIRARABAIS_API_KEY

const { results } = await bar.searchMaterials({ query: '2x4x8 épinette' });
const product = results.find((r) => r.type === 'comparable');

const { retailers } = await bar.comparePrices({ canonical_id: product.canonical_id });
const best = retailers.find((r) => r.is_cheapest);
console.log(`${best.retailer_name}: $${best.price_cad}`);
```

## Command line

```bash
export BATIRARABAIS_API_KEY=bar_sk_...
npx batirarabais search "gypse 1/2 4x8"        # free
npx batirarabais prices DRYWALL-1-2-4X8        # 1 credit
npx batirarabais near "J0K 2T0" --radius 30    # free
npx batirarabais credits                       # free
```

Add `--json` for the raw response. `npx batirarabais help` lists everything.

No dependencies. TypeScript types included. Node 18 or later, ES module. Server-side only: the API refuses calls made from a browser.

## Get a key

A free account gets 10 credits a month, enough to build and test. After that, a paid plan. Each price uses the credits of the account that owns the key. With Claude Code, Codex or Cursor, connect the MCP server and ask the agent to create the key (`create_api_key`):

```bash
claude mcp add --transport http -s user batirarabais https://batirarabais.ca/api/mcp
```

Or create one in your account settings: https://batirarabais.ca/app/parametres#cles-api. Keep it in `BATIRARABAIS_API_KEY`, out of your code.

## Methods

| Method | What it does | Cost |
|---|---|---|
| `searchMaterials({ query, limit })` | Finds a product, returns its `canonical_id` | Free |
| `comparePrices({ canonical_id, lat, lng, radius_km })` | The price at each retailer, cheapest first | 1 credit |
| `browseVitrine({ canonical_id, color, format })` | Browses tile, vanities, faucets, with photos | 1 credit, then 1 per filter or batch of 100 models |
| `retailersNear({ postal_code, radius_km })` | Retailers with a store nearby | Free |
| `credits()` | Plan and credits left | Free |

10 free credits a month, more with a [plan](https://batirarabais.ca/tarifs). Parameters and responses: https://batirarabais.ca/developers (French) and the [OpenAPI spec](https://batirarabais.ca/api/v1/openapi.json).

## Errors

```js
import { BatirARabaisError } from 'batirarabais';

try {
  await bar.comparePrices({ canonical_id });
} catch (error) {
  if (error instanceof BatirARabaisError && error.code === 'quota_exceeded') {
    // No credits left. Nothing was charged.
  }
}
```

`status`, `code`, `message`, `details`, and `retryAfter` on a 429. The SDK never retries by itself, because a price costs a credit.

To retry safely, send the same idempotency key again: the API replays its first answer for 24 hours, without charging.

```js
import { randomUUID } from 'node:crypto';

const idempotencyKey = randomUUID();
const prices = await bar.comparePrices({ canonical_id }, { idempotencyKey });
// Network error? Same call, same key: no second credit.
```

Every response carries `RateLimit-Policy`, `RateLimit` and `X-RateLimit-Remaining`: the calls left today.

## What is allowed

Showing our prices in your own software, for you or your customers, up to 500 credits a month. Past that, write to partenaires@batirarabais.ca. Reselling the raw data, building a derived price database, training a model or building a competing comparison service requires a written agreement. [Terms](https://batirarabais.ca/conditions#mcp).

## En français

Le SDK officiel de l'API Bâtir à Rabais : le prix des matériaux de construction chez les détaillants du Québec, dans votre logiciel de soumission, votre ERP, votre site ou votre script.

1. `npm install batirarabais`
2. Créez une clé dans vos [paramètres](https://batirarabais.ca/app/parametres#cles-api) et mettez-la dans `BATIRARABAIS_API_KEY`.
3. Cherchez un produit avec `searchMaterials` (gratuit), puis lisez ses prix avec `comparePrices` (1 crédit).

En ligne de commande : `npx batirarabais search "gypse 1/2"`, puis `npx batirarabais prices <canonical_id>`.

Un compte gratuit donne 10 crédits par mois, de quoi bâtir et tester. Ensuite, ça prend un [forfait](https://batirarabais.ca/tarifs), jusqu'à 500 crédits par mois en libre-service. Au-delà, écrivez à partenaires@batirarabais.ca. Documentation complète : https://batirarabais.ca/developers.
