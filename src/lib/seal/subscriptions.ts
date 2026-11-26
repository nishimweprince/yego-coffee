import "server-only";

import { getCustomerOverview } from "@/lib/customer/account";
import { sealRequest } from "./client";
import { mapSealSubscription, numericCustomerId, type SealRecord } from "./mappers";
import type { ApiSealSubscription, ApiSealSubscriptionList } from "./types.api";

/**
 * The signed-in customer's subscriptions, read from Seal (plan.md §112).
 *
 * ## Ownership
 *
 * Seal's list can only be searched by text (email or name), so the
 * search finds *candidates*, never proof. Proof is Seal's `customer_id`
 * on the full record matching the customer id Shopify's Customer
 * Account API returns for this session's token. A record that fails
 * that test is dropped, whatever its email says.
 *
 * Nothing here takes a customer id or email from the browser.
 */

/** Seal allows 10 in flight per key; leave room for other requests. */
const CONCURRENCY = 4;

async function inBatches<T, R>(items: T[], size: number, run: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += size) {
    results.push(...(await Promise.all(items.slice(i, i + size).map(run))));
  }
  return results;
}

export async function getSealSubscription(sealId: number): Promise<ApiSealSubscription> {
  return sealRequest<ApiSealSubscription>({
    method: "GET",
    path: "subscription",
    query: { id: sealId },
  });
}

/** Who is signed in, as Shopify says — the only identity trusted here. */
async function signedInCustomer(): Promise<{ id: string; email: string } | null> {
  const overview = await getCustomerOverview();
  const id = overview ? numericCustomerId(overview.profile.id) : null;
  const email = overview?.profile.email ?? null;
  return id && email ? { id, email } : null;
}

const ORDER: Record<string, number> = {
  ACTIVE: 0,
  PAUSED: 1,
  UNKNOWN: 2,
  STALE: 2,
  FAILED: 2,
  CANCELLED: 3,
  EXPIRED: 4,
};

export async function getCustomerSealRecords(now = Date.now()): Promise<SealRecord[]> {
  const customer = await signedInCustomer();
  if (!customer) return [];

  const list = await sealRequest<ApiSealSubscriptionList>({
    method: "GET",
    path: "subscriptions",
    query: { query: customer.email },
  });

  // The search is fuzzy (it also matches names); narrow to this email
  // before spending a request per record, then prove ownership by id.
  const email = customer.email.toLowerCase();
  const candidates = (list.subscriptions ?? []).filter(
    (row) => row.email?.toLowerCase() === email,
  );

  const records = await inBatches(candidates, CONCURRENCY, (row) =>
    getSealSubscription(row.id),
  );

  return records
    .map((raw) => mapSealSubscription(raw, now))
    .filter((record): record is SealRecord => record !== null && record.customerId === customer.id)
    .toSorted(
      (a, b) =>
        (ORDER[a.view.status] ?? 2) - (ORDER[b.view.status] ?? 2) ||
        Date.parse(b.view.createdAt) - Date.parse(a.view.createdAt),
    );
}

/** One of the signed-in customer's subscriptions, by contract gid or `seal-<id>` key. */
export async function getCustomerSealRecord(
  contractGid: string,
  now = Date.now(),
): Promise<SealRecord | null> {
  const records = await getCustomerSealRecords(now);
  return records.find((record) => record.view.id === contractGid) ?? null;
}
