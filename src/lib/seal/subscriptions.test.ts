// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ME, NOW, mockSeal, sealAccount, sealSubscription } from "@/test/seal-fixtures";

vi.mock("server-only", () => ({}));

const overview = vi.fn();
vi.mock("@/lib/customer/account", () => ({
  getCustomerOverview: () => overview(),
}));

const { getCustomerSealRecord, getCustomerSealRecords } = await import("./subscriptions");

beforeEach(() => {
  vi.stubEnv("SEAL_API_TOKEN", "seal_token");
  vi.stubEnv("SEAL_API_BASE", "https://seal.test/shopify/merchant/api");
  overview.mockResolvedValue({
    profile: { id: ME.customerGid, email: ME.email },
    recentOrders: [],
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("getCustomerSealRecords", () => {
  it("returns only the signed-in customer's subscriptions, live first", async () => {
    const { active, paused, cancelled, foreign } = sealAccount();
    const seal = mockSeal([cancelled, foreign, paused, active]);
    vi.stubGlobal("fetch", seal.fetch);

    const records = await getCustomerSealRecords(NOW);

    expect(records.map((r) => r.view.status)).toEqual(["ACTIVE", "PAUSED", "CANCELLED"]);
    // The email search matched the foreign record; its customer id did not.
    expect(records.map((r) => r.sealId)).not.toContain(foreign.id);
    expect(seal.calls[0]).toMatchObject({ method: "GET", path: "subscriptions" });
    expect(seal.calls[0]!.query.get("query")).toBe(ME.email);
  });

  it("shows a subscription Seal has as ACTIVE as active — Seal decides, not Shopify", async () => {
    const seal = mockSeal([sealSubscription({ status: "ACTIVE" })]);
    vi.stubGlobal("fetch", seal.fetch);
    const [record] = await getCustomerSealRecords(NOW);
    expect(record!.view.status).toBe("ACTIVE");
  });

  it("ignores fuzzy search hits whose email is not exactly the customer's", async () => {
    const lookalike = sealSubscription({ email: "not-ada@example.com" });
    const seal = mockSeal([lookalike]);
    vi.stubGlobal("fetch", seal.fetch);

    expect(await getCustomerSealRecords(NOW)).toEqual([]);
    // No full read is spent on a record that is not a candidate.
    expect(seal.calls.filter((c) => c.path === "subscription")).toHaveLength(0);
  });

  it("returns nothing when Shopify cannot say who is signed in", async () => {
    overview.mockResolvedValue(null);
    const seal = mockSeal(Object.values(sealAccount()));
    vi.stubGlobal("fetch", seal.fetch);
    expect(await getCustomerSealRecords(NOW)).toEqual([]);
    expect(seal.calls).toHaveLength(0);
  });

  it("throws when Seal is down, for the account error page to handle", async () => {
    vi.stubGlobal("fetch", mockSeal([], { failWith: 500 }).fetch);
    await expect(getCustomerSealRecords(NOW)).rejects.toThrow(/Seal/);
  });
});

describe("getCustomerSealRecord", () => {
  it("finds one of the customer's own subscriptions by contract gid", async () => {
    const { active, foreign } = sealAccount();
    vi.stubGlobal("fetch", mockSeal([active, foreign]).fetch);

    const own = await getCustomerSealRecord(
      `gid://shopify/SubscriptionContract/${active.shopify_graphql_subscription_contract_id}`,
      NOW,
    );
    expect(own?.sealId).toBe(active.id);
  });

  it("never returns another customer's subscription, even by its exact gid", async () => {
    const { active, foreign } = sealAccount();
    vi.stubGlobal("fetch", mockSeal([active, foreign]).fetch);

    expect(
      await getCustomerSealRecord(
        `gid://shopify/SubscriptionContract/${foreign.shopify_graphql_subscription_contract_id}`,
        NOW,
      ),
    ).toBeNull();
  });
});
