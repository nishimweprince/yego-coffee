import { describe, expect, it } from "vitest";
import { NOW, sealAttempt, sealItem, sealSubscription } from "@/test/seal-fixtures";
import { contractGid, mapSealSubscription, numericCustomerId, sealCadence } from "./mappers";

describe("sealCadence", () => {
  it.each([
    ["1 month", "Once a month"],
    ["2 month", "Every 2 months"],
    ["2 week", "Every 2 weeks"],
    ["1 week", "Every week"],
    ["6 week", "Every 6 weeks"],
    ["60 day", "Every 60 days"],
  ])("%s → %s", (interval, label) => {
    expect(sealCadence(interval)).toBe(label);
  });

  it("says nothing for a shape it does not know", () => {
    expect(sealCadence("")).toBeNull();
    expect(sealCadence("fortnightly")).toBeNull();
  });
});

describe("ids", () => {
  it("builds the contract gid from Seal's bare number", () => {
    expect(contractGid("38119375040")).toBe("gid://shopify/SubscriptionContract/38119375040");
    expect(contractGid("")).toBeNull();
    expect(contractGid("gid://x")).toBeNull();
  });

  it("reads a customer id from either form", () => {
    expect(numericCustomerId("gid://shopify/Customer/123")).toBe("123");
    expect(numericCustomerId("123")).toBe("123");
    expect(numericCustomerId("gid://shopify/Order/123")).toBeNull();
  });
});

describe("mapSealSubscription", () => {
  it("keeps Seal's status — the source of truth", () => {
    const record = mapSealSubscription(sealSubscription({ status: "ACTIVE" }), NOW)!;
    expect(record.view.status).toBe("ACTIVE");
    expect(record.view.source).toBe("seal");
  });

  it("maps lines with the variant split out of Seal's title, and prices as money", () => {
    const record = mapSealSubscription(
      sealSubscription({
        items: [sealItem({ title: "Dark Roast - Monthly Subscription - 12 oz / Ground", final_price: "19.0", quantity: 2 })],
        delivery_price: "8.0",
      }),
      NOW,
    )!;
    expect(record.view.lines[0]).toMatchObject({
      name: "Dark Roast - Monthly Subscription - 12 oz / Ground",
      variantTitle: "12 oz / Ground",
      quantity: 2,
      price: { amount: "19.00", currencyCode: "USD" },
    });
    expect(record.view.deliveryPrice).toEqual({ amount: "8.00", currencyCode: "USD" });
  });

  it("lists only future, unprocessed deliveries, in order, with Seal's attempt ids", () => {
    const record = mapSealSubscription(
      sealSubscription({
        billing_attempts: [
          sealAttempt({ id: 3, date: "2027-01-13T02:00:00+00:00" }),
          sealAttempt({ id: 1, date: "2026-11-13T02:00:00+00:00", status: "completed" }),
          sealAttempt({ id: 2, date: "2026-12-13T02:00:00+00:00", skipped_on: "2026-11-20T00:00:00Z" }),
        ],
      }),
      NOW,
    )!;
    expect(record.view.upcoming).toEqual([
      { attemptId: 2, date: "2026-12-13T02:00:00+00:00", skipped: true },
      { attemptId: 3, date: "2027-01-13T02:00:00+00:00", skipped: false },
    ]);
    // The next charge is the first delivery that is not skipped.
    expect(record.view.nextBillingDate).toBe("2027-01-13T02:00:00+00:00");
  });

  it("flags a failed last charge", () => {
    const record = mapSealSubscription(
      sealSubscription({
        billing_attempts: [
          sealAttempt({ date: "2026-10-13T02:00:00+00:00", status: "completed" }),
          sealAttempt({ date: "2026-11-13T02:00:00+00:00", status: "error" }),
          sealAttempt({ date: "2026-12-13T02:00:00+00:00" }),
        ],
      }),
      NOW,
    )!;
    expect(record.view.lastPaymentFailed).toBe(true);
  });

  it("offers only the changes Seal's status allows", () => {
    const can = (status: string) => mapSealSubscription(sealSubscription({ status }), NOW)!.view.can;
    expect(can("ACTIVE")).toEqual({ pause: true, resume: false, cancel: true, skip: true });
    expect(can("PAUSED")).toEqual({ pause: false, resume: true, cancel: true, skip: false });
    expect(can("CANCELLED")).toEqual({ pause: false, resume: false, cancel: false, skip: false });
    expect(mapSealSubscription(sealSubscription({ status: "WEIRD" }), NOW)!.view.status).toBe("UNKNOWN");
  });

  it("shows no deliveries for a subscription that is not running", () => {
    expect(mapSealSubscription(sealSubscription({ status: "PAUSED" }), NOW)!.view.upcoming).toEqual([]);
  });

  it("passes Seal's portal link through", () => {
    expect(mapSealSubscription(sealSubscription(), NOW)!.view.portalUrl).toMatch(/\/a\/subscriptions\/manage\//);
  });

  it("keeps a subscription added by hand in Seal, keyed by Seal's id", () => {
    // "Recurring invoices": billed by invoice, no Shopify contract.
    const record = mapSealSubscription(
      sealSubscription({ id: 17882211, shopify_graphql_subscription_contract_id: "" }),
      NOW,
    );
    expect(record?.view.id).toBe("seal-17882211");
    expect(record?.sealId).toBe(17882211);
  });

  it("drops a record it cannot attribute to a customer", () => {
    expect(mapSealSubscription(sealSubscription({ customer_id: "" }), NOW)).toBeNull();
  });
});
