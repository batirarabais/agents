/**
 * Official SDK for the Bâtir à Rabais API (https://batirarabais.ca/developers).
 * Server-side only: the API refuses calls made from a browser.
 *
 * No automatic retry, on purpose: comparePrices() and browseVitrine() use
 * credits, and a blind retry could pay twice for the same answer. To retry
 * safely, pass the same { idempotencyKey } again: the API replays its first
 * answer without charging.
 */

const DEFAULT_BASE_URL = 'https://batirarabais.ca/api/v1';
const DEFAULT_TIMEOUT_MS = 30_000;

export class BatirARabaisError extends Error {
  constructor(message, { status, code, details, retryAfter, cause } = {}) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = 'BatirARabaisError';
    this.status = status ?? 0;
    this.code = code ?? 'unknown_error';
    this.details = details ?? {};
    this.retryAfter = retryAfter ?? null;
  }
}

function envKey() {
  return typeof process === 'undefined' ? undefined : process.env?.BATIRARABAIS_API_KEY;
}

/** The key only ever travels over HTTPS (or to a local test server). */
function checkedBaseUrl(value) {
  const url = new URL(value);
  const local = url.hostname === 'localhost' || url.hostname.endsWith('.localhost') || url.hostname === '127.0.0.1';
  if (url.protocol !== 'https:' && !local) throw new TypeError('baseUrl must use https.');
  return value.replace(/\/+$/, '');
}

export class BatirARabais {
  #apiKey;
  #baseUrl;
  #timeoutMs;
  #fetch;

  constructor(options = {}) {
    const apiKey = options.apiKey ?? envKey();
    if (!apiKey) {
      throw new BatirARabaisError(
        'Missing API key. Set BATIRARABAIS_API_KEY or pass { apiKey }. Create a key: https://batirarabais.ca/developers',
        { code: 'missing_api_key' },
      );
    }
    this.#apiKey = apiKey;
    this.#baseUrl = checkedBaseUrl(options.baseUrl ?? DEFAULT_BASE_URL);
    this.#timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.#fetch = options.fetch ?? ((...args) => globalThis.fetch(...args));
  }

  /** Find a product in the catalog. Free, returns no price. */
  searchMaterials(params) {
    return this.#request('GET', '/materials/search', params);
  }

  /** The price at each retailer, cheapest first. 1 credit per call. */
  comparePrices(params, options) {
    return this.#request('POST', '/prices/compare', params, options);
  }

  /** Browse a showroom category (tile, vanities, faucets). Uses credits, unless with_prices is false. */
  browseVitrine(params, options) {
    return this.#request('POST', '/vitrines/browse', params, options);
  }

  /** Retailers with a store around a point. Free. */
  retailersNear(params) {
    return this.#request('GET', '/retailers/near', params);
  }

  /** Plan and credits left. Free. */
  credits() {
    return this.#request('GET', '/credits');
  }

  async #request(method, path, params = {}, options = {}) {
    let url = this.#baseUrl + path;
    const init = {
      method,
      headers: { Authorization: `Bearer ${this.#apiKey}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(this.#timeoutMs),
    };
    if (method === 'GET') {
      const query = new URLSearchParams();
      for (const [name, value] of Object.entries(params)) {
        if (value !== undefined && value !== null) query.set(name, String(value));
      }
      if (query.toString()) url += `?${query}`;
    } else {
      init.headers['Content-Type'] = 'application/json';
      if (options?.idempotencyKey !== undefined) init.headers['Idempotency-Key'] = String(options.idempotencyKey);
      init.body = JSON.stringify(params);
    }

    let response;
    let text;
    try {
      response = await this.#fetch(url, init);
      text = await response.text();
    } catch (cause) {
      const timedOut = cause?.name === 'TimeoutError';
      throw new BatirARabaisError(
        timedOut ? `No answer after ${this.#timeoutMs} ms.` : 'Could not reach the Bâtir à Rabais API.',
        { status: response?.status, code: timedOut ? 'timeout' : 'network_error', cause },
      );
    }

    let body;
    try {
      body = JSON.parse(text);
    } catch {
      body = null;
    }
    if (response.ok && body) return body;

    const { code, message, ...details } = body?.error ?? {};
    const retryAfter = Number(response.headers.get('retry-after'));
    throw new BatirARabaisError(message ?? `Unexpected response (HTTP ${response.status}).`, {
      status: response.status,
      code: code ?? 'unexpected_response',
      details,
      retryAfter: retryAfter > 0 ? retryAfter : null,
    });
  }
}

export default BatirARabais;
