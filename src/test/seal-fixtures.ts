import { vi } from "vitest";
import type {
  ApiSealBillingAttempt,
  ApiSealItem,
  ApiSealSubscription,
} from "@/lib/seal/types.api";

/**
 * Seal Subscriptions fixtures and a mocked Seal API (plan.md §112).
 *
 * Shaped field-for-field on live responses captured 2026-11-26 —
 * prices as strings, Shopify ids as numeric strings, an upcoming
 * attempt with status "" — but every name, email, address and id here
 * is invented. `scripts/seal-smoke.ts` checks the live API still has
 * the fields these rely on.
 *
 * No test that uses these touches the network.
 */

export const NOW = Date.parse("2026-11-26T12:00:00Z");

export const ME = {
  customerId: "7000000000001",
  customerGid: "gid://shopify/Customer/7000000000001",
  email: "ada@example.com",
};

export const SOMEONE_ELSE = {
  customerId: "7000000000999",
  email: "ada@example.com.evil.test",
};

let nextId = 1_000;

export function sealItem(overrides: Partial<ApiSealItem> = {}): ApiSealItem {
  return {
    id: nextId++,
    product_id: "9000000000001",
    variant_id: "8000000000001",
    title: "Medium Roast - Monthly Subscription - 12 oz / Whole Bean",
    quantity: 1,
    price: "17.0",
    final_price: "17.0",
    is_one_time_item: 0,
    ...overrides,
  };
}

export function sealAttempt(overrides: Partial<ApiSealBillingAttempt> = {}): ApiSealBillingAttempt {
  return {
    id: nextId++,
    date: "2026-12-13T02:00:00+00:00",
    status: "",
    skipped_on: null,
    ...overrides,
  };
}

export function sealSubscription(overrides: Partial<ApiSealSubscription> = {}): ApiSealSubscription {
  return {
    id: nextId++,
    email: ME.email,
    status: "ACTIVE",
    order_placed: "2026-09-12T22:21:25-04:00",
    delivery_interval: "1 month",
    billing_interval: "1 month",
    currency: "USD",
    delivery_price: "8.0",
    customer_id: ME.customerId,
    shopify_graphql_subscription_contract_id: String(30_000_000_000 + nextId),
    edit_url: "https://store.example/a/subscriptions/manage/abc/xyz",
    cancelled_on: "",
    paused_on: "",
    items: [sealItem()],
    billing_attempts: [
      sealAttempt({ date: "2026-10-13T02:00:00+00:00", status: "completed" }),
      sealAttempt({ date: "2026-11-13T02:00:00+00:00", status: "completed" }),
      sealAttempt({ date: "2026-12-13T02:00:00+00:00" }),
      sealAttempt({ date: "2027-01-13T02:00:00+00:00" }),
    ],
    ...overrides,
  };
}

/**
 * A realistic account: an active Medium Roast with one skipped
 * delivery, a paused Dark Roast, an old cancelled 5 lb Bag, and a
 * record whose email search would match but which belongs to another
 * customer.
 */
export function sealAccount() {
  const active = sealSubscription({
    shopify_graphql_subscription_contract_id: "38100000001",
    billing_attempts: [
      sealAttempt({ date: "2026-11-13T02:00:00+00:00", status: "completed" }),
      sealAttempt({ id: 501, date: "2026-12-13T02:00:00+00:00", skipped_on: "2026-11-20T10:00:00+00:00" }),
      sealAttempt({ id: 502, date: "2027-01-13T02:00:00+00:00" }),
    ],
  });
  const paused = sealSubscription({
    status: "PAUSED",
    paused_on: "2026-11-01T00:00:00+00:00",
    shopify_graphql_subscription_contract_id: "38100000002",
    delivery_interval: "2 week",
    billing_interval: "2 week",
    items: [sealItem({ title: "Dark Roast - Bi-Monthly Subscription - 12 oz / Ground", price: "19.0", final_price: "19.0" })],
  });
  const cancelled = sealSubscription({
    status: "CANCELLED",
    cancelled_on: "2025-11-25T15:41:06+00:00",
    order_placed: "2025-06-22T10:00:00-04:00",
    shopify_graphql_subscription_contract_id: "38100000003",
    items: [sealItem({ title: "5 lb Bag - Medium", price: "75.0", final_price: "75.0" })],
  });
  const foreign = sealSubscription({
    email: ME.email,
    customer_id: SOMEONE_ELSE.customerId,
    shopify_graphql_subscription_contract_id: "38100000999",
  });
  return { active, paused, cancelled, foreign };
}

export type SealCall = { method: string; path: string; query: URLSearchParams; body: unknown };

/**
 * A stand-in for Seal's API on a stubbed `fetch`. Holds subscriptions
 * in memory, answers the endpoints this app uses the way Seal does
 * (envelope, 404 for an unknown id), applies PUTs to its own state so
 * a re-read sees the change, and records every call.
 *
 * `apply: false` makes PUTs succeed without changing anything — the
 * "Seal said yes but nothing happened" case the actions must catch.
 */
export function mockSeal(
  subscriptions: ApiSealSubscription[],
  options: { apply?: boolean; failWith?: number } = {},
) {
  const store = new Map(subscriptions.map((s) => [s.id, structuredClone(s)]));
  const calls: SealCall[] = [];
  const apply = options.apply ?? true;

  const reply = (status: number, body: unknown) =>
    Promise.resolve(
      new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
      }),
    );

  const fetchMock = vi.fn((input: string | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    const path = url.pathname.replace(/^.*\/merchant\/api\//, "").replace(/\/+$/, "");
    const method = init?.method ?? "GET";
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ method, path, query: url.searchParams, body });

    if (options.failWith) return reply(options.failWith, { success: false, payload: [], error: "Mock failure" });

    if (method === "GET" && path === "subscriptions") {
      const query = (url.searchParams.get("query") ?? "").toLowerCase();
      const rows = [...store.values()]
        .filter((s) => !query || s.email.toLowerCase().includes(query))
        .map(({ id, email, status }) => ({ id, email, status }));
      return reply(200, { success: true, payload: { subscriptions: rows, next_cursor: null } });
    }

    if (method === "GET" && path === "subscription") {
      const record = store.get(Number(url.searchParams.get("id")));
      return record
        ? reply(200, { success: true, payload: record })
        : reply(404, { success: false, payload: [], error: "Subscription was not found." });
    }

    if (method === "PUT" && path === "subscription") {
      const record = store.get(Number(body?.id));
      if (!record) return reply(404, { success: false, payload: [], error: "Subscription was not found." });
      if (apply) {
        record.status =
          body.action === "pause" ? "PAUSED" : body.action === "cancel" ? "CANCELLED" : "ACTIVE";
      }
      return reply(200, { success: true, payload: record });
    }

    if (method === "PUT" && path === "subscription-billing-attempt") {
      const record = store.get(Number(body?.subscription_id));
      const attempt = record?.billing_attempts.find((a) => a.id === Number(body?.id));
      if (!record || !attempt) return reply(404, { success: false, payload: [], error: "Not found." });
      if (apply) attempt.skipped_on = body.action === "skip" ? "2026-11-26T12:00:00+00:00" : null;
      return reply(200, { success: true, payload: record });
    }

    return reply(404, { success: false, payload: [], error: `Mock has no ${method} ${path}` });
  });

  return { fetch: fetchMock, calls, store };
}
