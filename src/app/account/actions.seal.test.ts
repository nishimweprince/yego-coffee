// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ME, NOW, mockSeal, sealAccount } from "@/test/seal-fixtures";

/**
 * Subscription changes go through Seal (plan.md §112). Every test runs
 * against the mocked Seal in `seal-fixtures.ts`; nothing reaches the
 * network, and nothing may reach Shopify's contract mutations — writing
 * those directly is what left Seal and the site disagreeing.
 */

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const tokens = vi.fn();
vi.mock("@/lib/customer/session", () => ({ readTokens: () => tokens() }));

const customerRequest = vi.fn();
vi.mock("@/lib/customer/client", () => ({
  customerRequest: (...args: unknown[]) => customerRequest(...args),
}));

vi.mock("@/lib/customer/account", () => ({
  getCustomerOverview: async () => ({
    profile: { id: ME.customerGid, email: ME.email },
    recentOrders: [],
  }),
}));

const actions = await import("./actions");

const gid = (numeric: string) => `gid://shopify/SubscriptionContract/${numeric}`;

beforeEach(() => {
  // The fixtures' deliveries are dated around NOW; pin the clock so the
  // tests do not start failing once those dates pass.
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  vi.stubEnv("SEAL_API_TOKEN", "seal_token");
  vi.stubEnv("SEAL_API_BASE", "https://seal.test/shopify/merchant/api");
  tokens.mockResolvedValue({ accessToken: "at", refreshToken: "rt", idToken: null, expiresAt: Date.now() + 60_000 });
  customerRequest.mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function setup(options?: Parameters<typeof mockSeal>[1]) {
  const account = sealAccount();
  const seal = mockSeal(Object.values(account), options);
  vi.stubGlobal("fetch", seal.fetch);
  const puts = () => seal.calls.filter((c) => c.method === "PUT");
  return { ...account, seal, puts };
}

describe.each([
  ["pause", "active", actions.pauseSubscriptionAction, "PAUSED"],
  ["resume", "paused", actions.resumeSubscriptionAction, "ACTIVE"],
  ["cancel", "active", actions.cancelSubscriptionAction, "CANCELLED"],
] as const)("%s", (action, which, run, expected) => {
  it(`asks Seal to ${action} and confirms by re-reading`, async () => {
    const env = setup();
    const target = env[which];

    expect(await run(gid(target.shopify_graphql_subscription_contract_id))).toEqual({ ok: true });
    expect(env.puts()).toEqual([
      expect.objectContaining({ path: "subscription", body: { id: target.id, action } }),
    ]);
    expect(env.seal.store.get(target.id)!.status).toBe(expected);
    expect(customerRequest).not.toHaveBeenCalled();
  });

  it(`reports failure when Seal accepts the ${action} but nothing changed`, async () => {
    const env = setup({ apply: false });
    const result = await run(gid(env[which].shopify_graphql_subscription_contract_id));
    expect(result).toMatchObject({ ok: false, message: expect.stringMatching(/Nothing has changed/) });
  });
});

describe("ownership", () => {
  it("refuses another customer's subscription without touching Seal", async () => {
    const env = setup();
    const result = await actions.cancelSubscriptionAction(
      gid(env.foreign.shopify_graphql_subscription_contract_id),
    );
    expect(result).toMatchObject({ ok: false, message: expect.stringMatching(/could not be identified/) });
    expect(env.puts()).toHaveLength(0);
  });

  it("refuses a malformed id before any request", async () => {
    const env = setup();
    expect(await actions.pauseSubscriptionAction("38100000001")).toMatchObject({ ok: false });
    expect(env.seal.calls).toHaveLength(0);
  });

  it("asks a signed-out visitor to sign in", async () => {
    tokens.mockResolvedValue(null);
    setup();
    expect(await actions.pauseSubscriptionAction(gid("38100000001"))).toMatchObject({ signedOut: true });
  });

  it("makes no change at all when Seal is not configured", async () => {
    vi.stubEnv("SEAL_API_TOKEN", "");
    const env = setup();
    expect(await actions.cancelSubscriptionAction(gid("38100000001"))).toMatchObject({ ok: false });
    expect(env.seal.calls).toHaveLength(0);
    expect(customerRequest).not.toHaveBeenCalled();
  });
});

describe("skip and restore", () => {
  it("skips one of this subscription's upcoming deliveries by Seal's attempt id", async () => {
    const env = setup();
    const contractId = gid(env.active.shopify_graphql_subscription_contract_id);

    expect(await actions.skipDeliveryAction({ contractId, attemptId: 502 })).toEqual({ ok: true });
    expect(env.puts()[0]).toMatchObject({
      path: "subscription-billing-attempt",
      body: { id: 502, subscription_id: env.active.id, action: "skip" },
    });
  });

  it("restores a skipped delivery", async () => {
    const env = setup();
    const contractId = gid(env.active.shopify_graphql_subscription_contract_id);
    expect(await actions.unskipDeliveryAction({ contractId, attemptId: 501 })).toEqual({ ok: true });
    expect(env.puts()[0]!.body).toMatchObject({ id: 501, action: "unskip" });
  });

  it("refuses a delivery id that is not one of this subscription's", async () => {
    const env = setup();
    const contractId = gid(env.active.shopify_graphql_subscription_contract_id);
    const foreignAttempt = env.foreign.billing_attempts.at(-1)!.id;

    const result = await actions.skipDeliveryAction({ contractId, attemptId: foreignAttempt });
    expect(result).toMatchObject({ ok: false, message: "That delivery could not be identified." });
    expect(env.puts()).toHaveLength(0);
  });

  it("reports failure when the skip did not stick", async () => {
    const env = setup({ apply: false });
    const contractId = gid(env.active.shopify_graphql_subscription_contract_id);
    expect(await actions.skipDeliveryAction({ contractId, attemptId: 502 })).toMatchObject({ ok: false });
  });
});
