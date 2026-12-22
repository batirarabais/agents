/**
 * The official Bâtir à Rabais command line: building material prices in Quebec,
 * from the terminal. `npx batirarabais help`. The executable is `bin.js`; this
 * module only exports, so the tests can import it.
 *
 * Reads the key from BATIRARABAIS_API_KEY. Never takes it as an argument: a key
 * typed on the command line ends up in the shell history.
 */
import { BatirARabais, BatirARabaisError } from './index.js';

const HELP = `batirarabais: building material prices at Quebec hardware stores, store by store.

Usage:
  npx batirarabais search <words>            Find a product and its canonical_id (free)
  npx batirarabais prices <canonical_id>     The price at each retailer (1 credit)
      --lat <n> --lng <n> --radius <km>      Put the stores near a job site first
  npx batirarabais near <postal code>        Retailers with a store nearby (free)
      --radius <km>
  npx batirarabais credits                   Plan and credits left (free)

Options:
  --json     Print the raw API response
  --limit n  Number of search results (1 to 25)

The key comes from BATIRARABAIS_API_KEY. A free account gets 10 credits a month.
Create a key: https://batirarabais.ca/developers`;

/** `--name value` options and the words around them. */
export function parseArgs(argv) {
  const words = [];
  const options = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--json' || arg === '--help' || arg === '-h') options[arg.replace(/^-+/, '')] = true;
    else if (arg.startsWith('--')) {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith('--')) throw new UsageError(`${arg} needs a value.`);
      options[arg.slice(2)] = value;
      i += 1;
    } else words.push(arg);
  }
  return { words, options };
}

class UsageError extends Error {}

function number(options, name) {
  if (options[name] === undefined) return undefined;
  const n = Number(options[name]);
  if (!Number.isFinite(n)) throw new UsageError(`--${name} must be a number.`);
  return n;
}

const money = (n) => (typeof n === 'number' ? `${n.toFixed(2)} $` : 'no price');

/** The lines to print for a command's response. */
export function format(command, result) {
  if (command === 'search') {
    if (result.results.length === 0) return [`Nothing found for "${result.query}".`];
    return result.results.map((r) => `${r.canonical_id}  ${r.name_fr ?? ''}${r.type === 'comparable' ? '' : `  (${r.type})`}`);
  }
  if (command === 'prices') {
    const lines = [result.product_name];
    for (const r of result.retailers) {
      const where = r.store_city ? `, ${r.store_city}${typeof r.distance_km === 'number' ? ` (${r.distance_km} km)` : ''}` : '';
      const old = r.to_verify_in_store ? ', check in store' : '';
      lines.push(`${r.is_cheapest ? '*' : ' '} ${money(r.price_cad).padStart(10)}  ${r.retailer_name}${where}  [${String(r.observed_at).slice(0, 10)}${old}]`);
    }
    if (result.retailers.length === 0) lines.push('No price right now.');
    lines.push(`Credits used: ${result.comparisons_charged}, left: ${result.comparisons_remaining}`);
    return lines;
  }
  if (command === 'near') {
    if (result.retailers.length === 0) return [`No retailer within ${result.radius_km} km.`];
    return result.retailers.map((r) => `${String(r.nearest_km).padStart(4)} km  ${r.name}${r.nearest_city ? `, ${r.nearest_city}` : ''}  (${r.store_count} store${r.store_count > 1 ? 's' : ''})`);
  }
  return [`Plan: ${result.plan_tier}`, `Credits left: ${result.comparisons_remaining} of ${result.monthly_quota}`];
}

/**
 * Runs one command. `client` and `print` are injected for the tests. Returns the exit code.
 * @param {string[]} argv
 * @param {{ client?: any, print?: (line: string) => void, printError?: (line: string) => void, env?: Record<string, string | undefined> }} [deps]
 * @returns {Promise<number>}
 */
export async function run(argv, { client, print = console.log, printError = console.error, env = process.env } = {}) {
  let parsed;
  try {
    parsed = parseArgs(argv);
  } catch (e) {
    printError(e.message);
    return 2;
  }
  const { words, options } = parsed;
  const [command, ...rest] = words;
  if (!command || command === 'help' || options.help || options.h) {
    print(HELP);
    return command || options.help || options.h ? 0 : 2;
  }

  try {
    // The arguments are checked before the key: a typo never needs a key to be told.
    let call;
    if (command === 'search') {
      if (rest.length === 0) throw new UsageError('What should I look for? npx batirarabais search "gypse 1/2"');
      const params = { query: rest.join(' '), limit: number(options, 'limit') };
      call = (bar) => bar.searchMaterials(params);
    } else if (command === 'prices') {
      if (rest.length !== 1) throw new UsageError('Give one canonical_id. Find it with: npx batirarabais search <words>');
      const params = { canonical_id: rest[0], lat: number(options, 'lat'), lng: number(options, 'lng'), radius_km: number(options, 'radius') };
      call = (bar) => bar.comparePrices(params);
    } else if (command === 'near') {
      if (rest.length === 0) throw new UsageError('Give a postal code: npx batirarabais near J0K 2T0');
      const params = { postal_code: rest.join(' '), radius_km: number(options, 'radius') };
      call = (bar) => bar.retailersNear(params);
    } else if (command === 'credits') {
      call = (bar) => bar.credits();
    } else {
      throw new UsageError(`Unknown command "${command}". Try: npx batirarabais help`);
    }
    const result = await call(client ?? new BatirARabais({ apiKey: env.BATIRARABAIS_API_KEY }));
    if (options.json) print(JSON.stringify(result, null, 2));
    else for (const line of format(command, result)) print(line);
    return 0;
  } catch (e) {
    if (e instanceof UsageError) {
      printError(e.message);
      return 2;
    }
    if (e instanceof BatirARabaisError) {
      printError(`${e.message}${e.code ? ` (${e.code})` : ''}`);
      return 1;
    }
    throw e;
  }
}
