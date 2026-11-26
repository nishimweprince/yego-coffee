import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { storefrontRequest } from "./client";

const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN", "yego.myshopify.com");
  vi.stubEnv("NEXT_PUBLIC_SHOPIFY_STOREFRONT_API_VERSION", "2026-07");
  vi.stubEnv("SHOPIFY_STOREFRONT_ACCESS_TOKEN", "public_token");
  fetchMock.mockResolvedValue(
    new Response(JSON.stringify({ data: { ok: true } }), { status: 200 }),
  );
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

function init(): RequestInit & { next?: unknown } {
  return fetchMock.mock.calls[0]![1] as RequestInit & { next?: unknown };
}

describe("storefrontRequest caching", () => {
  it("bypasses Next's data cache entirely when noStore is set", async () => {
    await storefrontRequest({ operation: "Cart", query: "{}", noStore: true });
    expect(init().cache).toBe("no-store");
    expect(init().next).toBeUndefined();
  });

  it("passes tags and a TTL for cacheable catalogue reads", async () => {
    await storefrontRequest({
      operation: "Products",
      query: "{}",
      tags: ["shopify:products"],
      revalidate: 900,
    });
    expect(init().cache).toBeUndefined();
    expect(init().next).toEqual({ tags: ["shopify:products"], revalidate: 900 });
  });
});

describe("cart reads and writes", () => {
  // A cached cartCreate hands one visitor's cart to the next visitor
  // who adds the same coffee. Every call in cart.ts must opt out.
  const source = readFileSync(join(__dirname, "cart.ts"), "utf8");

  it("marks every Storefront call noStore", () => {
    const calls = source.match(/storefrontRequest</g) ?? [];
    const noStore = source.match(/noStore: true/g) ?? [];
    expect(calls.length).toBeGreaterThan(0);
    expect(noStore.length).toBe(calls.length);
  });

  it("never sets a revalidate on a cart call", () => {
    expect(source).not.toMatch(/revalidate:/);
  });
});
