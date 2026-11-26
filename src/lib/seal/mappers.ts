import { formatCadence } from "@/lib/shopify/cadence";
import type {
  BillingCycle,
  SubscriptionContract,
  SubscriptionStatus,
} from "@/lib/customer/types";
import type { ApiSealBillingAttempt, ApiSealSubscription } from "./types.api";

/**
 * Seal records → the account area's subscription view (plan.md §112).
 *
 * Seal is mapped into the same `SubscriptionContract` the pages already
 * render, so a page has one code path whichever source is configured.
 * The page URL stays keyed by the Shopify contract gid, so links that
 * worked before keep working.
 */

/** A mapped record plus the ids only the server may use. */
export type SealRecord = {
  sealId: number;
  /** Numeric Shopify customer id, for the ownership check. */
  customerId: string;
  view: SubscriptionContract;
};

const CONTRACT_GID = "gid://shopify/SubscriptionContract/";
const CUSTOMER_GID = "gid://shopify/Customer/";

/** Upcoming deliveries shown, as many as Shopify's view showed. */
const UPCOMING_SHOWN = 4;

export function contractGid(numericId: string): string | null {
  return /^\d+$/.test(numericId) ? `${CONTRACT_GID}${numericId}` : null;
}

/**
 * The page key for a Seal subscription with no Shopify contract. A
 * subscription added by hand in Seal ("Recurring invoices") is billed by
 * invoice and never gets a contract, but it is still the customer's.
 */
export function sealKey(sealId: number): string {
  return `seal-${sealId}`;
}

/** "gid://shopify/Customer/123" or "123" → "123"; anything else → null. */
export function numericCustomerId(id: string): string | null {
  const tail = id.startsWith(CUSTOMER_GID) ? id.slice(CUSTOMER_GID.length) : id;
  return /^\d+$/.test(tail) ? tail : null;
}

const UNITS: Record<string, "DAY" | "WEEK" | "MONTH" | "YEAR"> = {
  day: "DAY",
  week: "WEEK",
  month: "MONTH",
  year: "YEAR",
};

/** "2 week" → "Every 2 weeks"; "60 day" → "Every 60 days". */
export function sealCadence(interval: string): string | null {
  const match = /^\s*(\d+)\s+(day|week|month|year)s?\s*$/i.exec(interval);
  if (!match) return null;
  return formatCadence(UNITS[match[2].toLowerCase()], Number(match[1]));
}

function status(value: string): SubscriptionStatus {
  const upper = value.toUpperCase();
  return upper === "ACTIVE" || upper === "PAUSED" || upper === "CANCELLED" || upper === "EXPIRED"
    ? upper
    : "UNKNOWN";
}

function money(amount: string | undefined, currencyCode: string) {
  const value = Number.parseFloat(amount ?? "");
  return Number.isFinite(value) ? { amount: value.toFixed(2), currencyCode } : null;
}

/** "Medium Roast - Monthly Subscription - 12 oz / Whole Bean" → its variant part. */
function variantOf(title: string): string | null {
  const parts = title.split(/\s+[-–—]\s+/);
  return parts.length > 1 ? parts[parts.length - 1]!.trim() || null : null;
}

function upcomingOf(attempts: ApiSealBillingAttempt[], now: number): BillingCycle[] {
  return attempts
    .filter((a) => a.status === "" && Date.parse(a.date) >= now)
    .toSorted((a, b) => Date.parse(a.date) - Date.parse(b.date))
    .slice(0, UPCOMING_SHOWN)
    .map((a) => ({ attemptId: a.id, date: a.date, skipped: Boolean(a.skipped_on) }));
}

/** The most recent attempt Seal has processed failed to charge. */
function lastAttemptFailed(attempts: ApiSealBillingAttempt[], now: number): boolean {
  const processed = attempts
    .filter((a) => a.status !== "" && Date.parse(a.date) <= now)
    .toSorted((a, b) => Date.parse(b.date) - Date.parse(a.date));
  return processed[0]?.status === "error";
}

/**
 * Keyed by the Shopify contract gid when there is one, else by Seal's
 * own id. Null when the record names no customer: without one it cannot
 * pass the ownership check.
 */
export function mapSealSubscription(
  raw: ApiSealSubscription,
  now = Date.now(),
): SealRecord | null {
  const customerId = numericCustomerId(raw.customer_id ?? "");
  if (!customerId || !Number.isSafeInteger(raw.id) || raw.id <= 0) return null;
  const id = contractGid(raw.shopify_graphql_subscription_contract_id ?? "") ?? sealKey(raw.id);

  const contractStatus = status(raw.status);
  const attempts = raw.billing_attempts ?? [];
  const upcoming = contractStatus === "ACTIVE" ? upcomingOf(attempts, now) : [];
  const currency = raw.currency || "USD";

  return {
    sealId: raw.id,
    customerId,
    view: {
      id,
      status: contractStatus,
      createdAt: raw.order_placed ?? "",
      nextBillingDate: upcoming.find((c) => !c.skipped)?.date ?? null,
      cadence: sealCadence(raw.delivery_interval ?? ""),
      lines: (raw.items ?? []).map((item) => ({
        id: String(item.id),
        name: item.title,
        variantTitle: variantOf(item.title),
        quantity: item.quantity,
        price: money(item.final_price || item.price, currency),
        image: null,
      })),
      deliveryPrice: money(raw.delivery_price, currency),
      lastPaymentFailed: contractStatus === "ACTIVE" && lastAttemptFailed(attempts, now),
      upcoming,
      source: "seal",
      portalUrl: raw.edit_url || null,
      can: {
        pause: contractStatus === "ACTIVE",
        resume: contractStatus === "PAUSED",
        cancel: contractStatus === "ACTIVE" || contractStatus === "PAUSED",
        skip: contractStatus === "ACTIVE",
      },
    },
  };
}
