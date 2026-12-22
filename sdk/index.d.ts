export interface BatirARabaisOptions {
  /** API key (`bar_sk_…`). Defaults to the BATIRARABAIS_API_KEY environment variable. */
  apiKey?: string;
  /** Defaults to https://batirarabais.ca/api/v1 */
  baseUrl?: string;
  /** Defaults to 30000. */
  timeoutMs?: number;
  /** Your own fetch, for tests or a proxy. */
  fetch?: typeof globalThis.fetch;
}

/** Puts the retailers around the job site first. `lat` and `lng` go together. */
export interface JobSite {
  lat?: number;
  lng?: number;
  /** 1 to 200, defaults to 50. */
  radius_km?: number;
  /** false: only stores inside the radius count, not sellers that deliver. Defaults to true. */
  include_delivery?: boolean;
}

export interface SearchMaterialsParams {
  /** What to look for, in French if possible: "2x4x8 épinette", "gypse 1/2 4x8". */
  query: string;
  /** 1 to 25, defaults to 10. */
  limit?: number;
}

export interface Material {
  canonical_id: string;
  name_fr: string | null;
  /** "comparable": use comparePrices(). "vitrine": use browseVitrine(). "main_oeuvre": a labour service, no price. */
  type: 'comparable' | 'vitrine' | 'main_oeuvre';
  url: string | null;
  /** Made to order, sold by quote: no price. */
  sur_mesure?: true;
  [field: string]: unknown;
}

export interface SearchMaterialsResult {
  query: string;
  results: Material[];
}

export interface ComparePricesParams extends JobSite {
  /** From searchMaterials(). Either canonical_id or slug is required. */
  canonical_id?: string;
  slug?: string;
  /** Retailers to show first, by name: ["Canac", "RONA"]. */
  retailers?: string[];
}

export interface Delivery {
  from_cad: number | null;
  free_over_cad: number | null;
  estimate_cad: number | null;
}

export interface RetailerPrice {
  retailer: string;
  retailer_name: string;
  /** The price at the till, before taxes. */
  price_cad: number;
  /** What the ranking uses: per unit of measure when the product is sold that way. */
  comparable_price_cad: number;
  per_unit_price_cad: number | null;
  unit: string | null;
  product_title: string | null;
  /** Purchase link. Keep it as is. */
  url: string | null;
  is_cheapest: boolean;
  /** When the price was read. */
  observed_at: string;
  /** true: the reading is old, tell the person to check in store. */
  to_verify_in_store: boolean;
  /** The next four only come with lat and lng. */
  zone?: string | null;
  distance_km?: number | null;
  store_city?: string | null;
  delivery?: Delivery | null;
  [field: string]: unknown;
}

export interface ComparePricesResult {
  canonical_id: string;
  product_name: string;
  product_url?: string | null;
  image_url: string | null;
  retailers: RetailerPrice[];
  cheapest_retailer?: string | null;
  spread_pct?: number;
  /** Credits used by this call. */
  comparisons_charged: number;
  /** Credits left on the plan. */
  comparisons_remaining: number;
  [field: string]: unknown;
}

export interface BrowseVitrineParams extends JobSite {
  /** From searchMaterials(). Either canonical_id or slug is required. */
  canonical_id?: string;
  slug?: string;
  color?: string;
  format?: string;
  finish?: string;
  brand?: string;
  style?: string;
  /** Other filters: a key of available_filters and its value. */
  filters?: Record<string, string>;
  /** Free text in the model names. */
  q?: string;
  tile_ids?: string[];
  retailers?: string[];
  /** Starts at 1. */
  page?: number;
  /** 1 to 24, defaults to 12. */
  limit?: number;
  /** false: no prices, no credits used. Defaults to true. */
  with_prices?: boolean;
}

export interface VitrineModel {
  tile_id: string;
  name: string;
  supplier: string;
  supplier_id: string | null;
  image_url: string | null;
  price_cad: number | null;
  regular_price_cad: number | null;
  unit: string | null;
  buy_url: string | null;
  price_note: string | null;
  [field: string]: unknown;
}

export interface BrowseVitrineResult {
  canonical_id: string;
  product_name: string | null;
  filtered_url: string | null;
  applied_filters: Record<string, string>;
  available_filters: Record<string, string[]>;
  total: number;
  page: number;
  page_size: number;
  tiles: VitrineModel[];
  prices_visible: boolean;
  quota_exceeded: boolean;
  comparisons_charged: number;
  comparisons_remaining: number | null;
  [field: string]: unknown;
}

export interface RetailersNearParams {
  /** Canadian postal code. Either postal_code, or lat and lng. */
  postal_code?: string;
  lat?: number;
  lng?: number;
  /** 1 to 200, defaults to 50. */
  radius_km?: number;
}

export interface NearbyRetailer {
  retailer: string;
  name: string;
  nearest_km: number;
  nearest_city: string | null;
  store_count: number;
}

export interface RetailersNearResult {
  origin: { lat: number; lng: number; postal_code: string | null };
  radius_km: number;
  retailers: NearbyRetailer[];
}

export interface CreditsResult {
  plan_tier: string;
  credits_mode: boolean;
  /** Credits used this period. */
  comparisons_used: number;
  /** Credits left this period. */
  comparisons_remaining: number;
  monthly_quota: number;
  rollover_balance: number;
  period_start: string;
  [field: string]: unknown;
}

export interface RequestOptions {
  /**
   * Send the same key again to retry safely: the API replays its first answer
   * for 24 hours, without charging. One key per request, a UUID for example.
   */
  idempotencyKey?: string;
}

export class BatirARabaisError extends Error {
  constructor(
    message: string,
    options?: { status?: number; code?: string; details?: Record<string, unknown>; retryAfter?: number | null; cause?: unknown },
  );
  /** HTTP status, 0 when there was no response. */
  status: number;
  /** quota_exceeded, product_not_found, use_browse_vitrine, rate_limited, invalid_parameters, idempotency_key_reused, timeout… */
  code: string;
  /** The other fields of the error. */
  details: Record<string, unknown>;
  /** Seconds to wait, on a 429. */
  retryAfter: number | null;
}

/** Server-side only: the API refuses calls made from a browser. */
export class BatirARabais {
  constructor(options?: BatirARabaisOptions);
  /** Find a product in the catalog. Free, returns no price. */
  searchMaterials(params: SearchMaterialsParams): Promise<SearchMaterialsResult>;
  /** The price at each retailer, cheapest first. 1 credit per call. */
  comparePrices(params: ComparePricesParams, options?: RequestOptions): Promise<ComparePricesResult>;
  /** Browse a showroom category (tile, vanities, faucets). Uses credits, unless with_prices is false. */
  browseVitrine(params: BrowseVitrineParams, options?: RequestOptions): Promise<BrowseVitrineResult>;
  /** Retailers with a store around a point. Free. */
  retailersNear(params: RetailersNearParams): Promise<RetailersNearResult>;
  /** Plan and credits left. Free. */
  credits(): Promise<CreditsResult>;
}

export default BatirARabais;
