/**
 * Raw Seal Subscriptions merchant API shapes (plan.md §112).
 *
 * Taken from live responses on 2026-11-26, not only from the docs:
 * prices arrive as strings ("17.0"), Shopify ids as numeric strings,
 * and an upcoming billing attempt has an empty `status`. Only fields
 * this app reads are listed; `scripts/seal-smoke.ts` checks that they
 * still exist with these types. Nothing above `mappers.ts` sees these.
 */

export type ApiSealEnvelope<T> = {
  success: boolean;
  payload: T;
  error?: string;
};

export type ApiSealStatus = "ACTIVE" | "PAUSED" | "CANCELLED" | "EXPIRED" | (string & {});

export type ApiSealItem = {
  id: number;
  product_id: string;
  variant_id: string;
  /** "{product} - {variant}", e.g. "Medium Roast - Monthly Subscription - 12 oz / Whole Bean". */
  title: string;
  quantity: number;
  price: string;
  final_price: string;
  is_one_time_item: number;
};

export type ApiSealBillingAttempt = {
  id: number;
  /** ISO 8601 with offset. */
  date: string;
  /** "" while upcoming, then "completed" or "error". */
  status: string;
  skipped_on: string | null;
};

/** A row from GET /subscriptions — no contract or customer id here. */
export type ApiSealSubscriptionSummary = {
  id: number;
  email: string;
  status: ApiSealStatus;
};

/** GET /subscription?id= — the full record. */
export type ApiSealSubscription = ApiSealSubscriptionSummary & {
  order_placed: string;
  delivery_interval: string;
  billing_interval: string;
  currency: string;
  delivery_price: string;
  /** Numeric string: the tail of gid://shopify/Customer/… */
  customer_id: string;
  /** Numeric string: the tail of gid://shopify/SubscriptionContract/… */
  shopify_graphql_subscription_contract_id: string;
  /** Seal's customer portal page for this subscription. */
  edit_url: string;
  cancelled_on: string;
  paused_on: string;
  items: ApiSealItem[];
  billing_attempts: ApiSealBillingAttempt[];
};

export type ApiSealSubscriptionList = {
  subscriptions: ApiSealSubscriptionSummary[];
  next_cursor: string | null;
};
