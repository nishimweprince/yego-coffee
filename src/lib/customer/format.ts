/**
 * Shared display helpers for the account area (plan.md §11, §111).
 */

/** "November 10, 2026", or null for a missing or unreadable date. */
export function formatLongDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
}

/** "Tue, Dec 1" — for a short list of upcoming deliveries. */
export function formatShortDate(value: string): string | null {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      });
}

/**
 * Shopify's statuses are SCREAMING_SNAKE enums. They are shown to
 * customers, so they are humanised — but never renamed: "PARTIALLY_
 * FULFILLED" becomes "Partially fulfilled", not "On its way", which
 * would be an invented promise about where a parcel is.
 */
export function humanise(status: string | null): string {
  if (!status) return "Unknown";
  const lower = status.replace(/_/g, " ").toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

/**
 * An order's state in one word. A cancelled order says so first.
 * No fulfillment yet is Shopify's own "Unfulfilled"; a fulfillment
 * Shopify reports as SUCCESS is "Fulfilled", the word its admin and
 * emails use. Anything else is humanised as returned.
 */
export function orderStatusLabel(order: {
  cancelledAt: string | null;
  fulfillmentStatus: string | null;
}): string {
  if (order.cancelledAt) return "Cancelled";
  if (!order.fulfillmentStatus) return "Unfulfilled";
  if (order.fulfillmentStatus.toUpperCase() === "SUCCESS") return "Fulfilled";
  return humanise(order.fulfillmentStatus);
}

/**
 * How a subscription line reads to a customer.
 *
 * Shopify names a contract line "{product} - {variant}", and the
 * subscription products carry their schedule in the title, so the raw
 * line reads "Medium Roast - Monthly Subscription - 12 oz / Whole Bean"
 * — an export, not a coffee. The schedule is shown separately (the
 * cadence), so it is dropped here; the variant becomes "12 oz · Whole
 * bean". Nothing is invented: every word kept is Shopify's.
 */
export function subscriptionDisplay(line: {
  name: string;
  variantTitle: string | null;
}): { name: string; detail: string | null } {
  let name = line.name.trim();
  const variant = line.variantTitle?.trim() || null;

  if (variant) {
    const suffix = new RegExp(`\\s*[-–—]\\s*${escapeRegExp(variant)}$`, "i");
    name = name.replace(suffix, "");
  }

  name =
    name
      .replace(/\s*[-–—]\s*(?:bi-?)?monthly\s+subscription$/i, "")
      .replace(/\s+subscription$/i, "")
      .trim() || line.name.trim();

  const detail = variant
    ? variant
        .split("/")
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
        .join(" · ")
    : null;

  return { name, detail };
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * What one delivery costs: each line's price times its quantity, plus
 * shipping. Arithmetic on Shopify's own amounts only (§2.1); null when
 * any amount is missing or the currencies disagree, rather than a total
 * that silently leaves something out.
 */
export function deliveryTotal(
  lines: Array<{ quantity: number; price: { amount: string; currencyCode: string } | null }>,
  shipping: { amount: string; currencyCode: string } | null,
): { amount: string; currencyCode: string } | null {
  const parts = [
    ...lines.map((l) => (l.price ? { ...l.price, times: l.quantity } : null)),
    ...(shipping ? [{ ...shipping, times: 1 }] : []),
  ];
  if (parts.length === 0 || parts.some((p) => p === null)) return null;

  const currency = parts[0]!.currencyCode;
  let cents = 0;
  for (const part of parts) {
    if (part!.currencyCode !== currency) return null;
    const value = Math.round(Number.parseFloat(part!.amount) * 100);
    if (!Number.isFinite(value)) return null;
    cents += value * part!.times;
  }
  return { amount: (cents / 100).toFixed(2), currencyCode: currency };
}
