import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { sealAttempt, sealItem, sealSubscription } from "@/test/seal-fixtures";

/**
 * Live Seal shape check (plan.md §112) — **read-only**.
 *
 *   pnpm seal:smoke
 *
 * The mocked tests trust `seal-fixtures.ts` to look like Seal. This
 * checks that it still does: every field the fixtures (and so the app)
 * rely on must exist on a live record with the same JSON type.
 *
 * - Only GET is possible: `get()` has no method parameter, and the last
 *   test fails if this file ever names another HTTP method.
 * - Only key names, types and counts are printed — never a value, so no
 *   customer's email, address or order leaves Seal.
 * - Runs only when `SEAL_SMOKE=1` (set by `pnpm seal:smoke`), so a
 *   plain `pnpm test` never calls Seal even with the token present.
 */

const token = process.env.SEAL_API_TOKEN ?? "";
const base = (process.env.SEAL_API_BASE || "https://app.sealsubscriptions.com/shopify/merchant/api").replace(/\/+$/, "");
const enabled = process.env.SEAL_SMOKE === "1" && Boolean(token);

async function get(path: string, query: Record<string, string> = {}): Promise<unknown> {
  const url = new URL(`${base}/${path}/`);
  for (const [k, v] of Object.entries(query)) url.searchParams.set(k, v);
  const response = await fetch(url, {
    headers: { "X-Seal-Token": token, "Content-Type": "application/json" },
    redirect: "follow",
  });
  expect(response.status, `GET /${path}`).toBe(200);
  const body = (await response.json()) as { success?: boolean; payload?: unknown };
  expect(body.success, `GET /${path} envelope`).toBe(true);
  return body.payload;
}

const kind = (value: unknown) => (value === null ? "null" : Array.isArray(value) ? "array" : typeof value);

/** Keys of `expected` missing from `actual`, or of a different JSON type. */
function drift(expected: object, actual: object, nullable: string[] = []): string[] {
  const live = actual as Record<string, unknown>;
  return Object.entries(expected).flatMap(([key, value]) => {
    if (!(key in live)) return [`${key}: missing`];
    const want = kind(value);
    const got = kind(live[key]);
    if (want === got || (nullable.includes(key) && (got === "null" || want === "null"))) return [];
    return [`${key}: expected ${want}, got ${got}`];
  });
}

describe.skipIf(!enabled)("Seal live shapes (read-only)", () => {
  it("lists subscriptions in the shape the app reads", async () => {
    const payload = (await get("subscriptions")) as { subscriptions: object[]; next_cursor: unknown };
    expect(Array.isArray(payload.subscriptions)).toBe(true);
    expect(payload.subscriptions.length).toBeGreaterThan(0);
    expect(drift({ id: 1, email: "", status: "" }, payload.subscriptions[0]!)).toEqual([]);
    console.info(`Seal list: ${payload.subscriptions.length} rows, next_cursor ${kind(payload.next_cursor)}`);
  });

  it("returns full records whose fields match the fixtures", async () => {
    const list = (await get("subscriptions")) as { subscriptions: Array<{ id: number }> };
    const raw = (await get("subscription", { id: String(list.subscriptions[0]!.id) })) as Record<string, unknown>;

    const fixture = sealSubscription();
    const { items, billing_attempts, ...scalars } = fixture;
    expect(drift(scalars, raw), "subscription fields").toEqual([]);

    const liveItems = raw.items as object[];
    expect(liveItems.length).toBeGreaterThan(0);
    expect(drift(sealItem(), liveItems[0]!), "item fields").toEqual([]);

    const liveAttempts = raw.billing_attempts as object[];
    if (liveAttempts.length > 0) {
      expect(drift(sealAttempt(), liveAttempts[0]!, ["skipped_on"]), "attempt fields").toEqual([]);
    }

    console.info(
      `Seal record: ${Object.keys(scalars).length} fields, ${liveItems.length} item(s), ${liveAttempts.length} attempt(s) — shapes match`,
    );
    void items;
    void billing_attempts;
  });
});

describe("Seal smoke script safety", () => {
  it("can only read: no method other than GET appears in this file", () => {
    const source = readFileSync(join(__dirname, "live.integration.test.ts"), "utf8");
    const methods = source.match(/\bmethod\s*:/g) ?? [];
    expect(methods).toEqual([]);
    expect(source).not.toMatch(/["'](PUT|POST|DELETE|PATCH)["']/);
  });
});
