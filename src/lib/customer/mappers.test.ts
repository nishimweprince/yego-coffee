import { describe, expect, it } from "vitest";
import {
  confirmsContractChange,
  mapAddress,
  mapOrderDetail,
  mapOrderSummary,
  mapProfile,
  mapSubscription,
} from "./mappers";

/**
 * These mappers have never seen a real response (§103.2), so what
 * matters most is how they behave when the response is not what was
 * assumed. Every test here is a shape the API might return that the
 * documentation did not promise — an absent field, a null nesting, an
 * empty connection — and the requirement is the same in all of them:
 * render a gap, never throw.
 */
describe("mapProfile", () => {
  it("maps a complete customer", () => {
    const profile = mapProfile({
      id: "gid://shopify/Customer/1",
      firstName: "Fatuma",
      lastName: "Tuyishime",
      emailAddress: { emailAddress: "f@example.com" },
      phoneNumber: { phoneNumber: "+15551234567" },
    })!;
    expect(profile.displayName).toBe("Fatuma");
    expect(profile.email).toBe("f@example.com");
  });

  // §11.2 greets by name. "Welcome back, null" is the failure to avoid.
  it("falls back to the email when there is no first name", () => {
    expect(mapProfile({ emailAddress: { emailAddress: "f@example.com" } })!.displayName)
      .toBe("f@example.com");
  });

  it("falls back again when there is no email either", () => {
    expect(mapProfile({})!.displayName).toBe("there");
  });

  it("treats an empty string as absent, not as a name", () => {
    expect(mapProfile({ firstName: "   " })!.displayName).toBe("there");
  });

  it("returns null for a null customer rather than an empty shell", () => {
    expect(mapProfile(null)).toBeNull();
  });

  it("survives a missing emailAddress nesting", () => {
    expect(() => mapProfile({ firstName: "A" })).not.toThrow();
    expect(mapProfile({ firstName: "A" })!.email).toBeNull();
  });
});

describe("mapOrderSummary", () => {
  it("maps an order with line items", () => {
    const order = mapOrderSummary({
      id: "gid://shopify/Order/1",
      name: "#1001",
      processedAt: "2026-08-01T10:00:00Z",
      financialStatus: "PAID",
      fulfillments: { nodes: [{ status: "SUCCESS" }] },
      totalPrice: { amount: "38.00", currencyCode: "USD" },
      lineItems: {
        nodes: [
          { title: "Dark Roast", quantity: 2 },
          { title: "Medium Roast", quantity: 1 },
        ],
      },
    });

    expect(order.name).toBe("#1001");
    expect(order.itemCount).toBe(3);
    expect(order.fulfillmentStatus).toBe("SUCCESS");
  });

  it("handles an order with no fulfilments yet", () => {
    const order = mapOrderSummary({ name: "#1002", fulfillments: { nodes: [] } });
    expect(order.fulfillmentStatus).toBeNull();
  });

  it("handles a missing total rather than rendering NaN", () => {
    expect(mapOrderSummary({ name: "#1003" }).total).toEqual({
      amount: "0.00",
      currencyCode: "USD",
    });
  });

  it("survives an entirely empty node", () => {
    expect(() => mapOrderSummary({})).not.toThrow();
    expect(mapOrderSummary({}).name).toBe("—");
  });
});

describe("mapOrderDetail", () => {
  it("flattens tracking across fulfilments", () => {
    const detail = mapOrderDetail({
      id: "1",
      name: "#1001",
      fulfillments: {
        nodes: [
          {
            status: "SUCCESS",
            trackingInformation: [
              { number: "1Z", url: "https://track", company: "UPS" },
            ],
          },
        ],
      },
      totalPrice: { amount: "38.00", currencyCode: "USD" },
      lineItems: { nodes: [] },
    })!;

    expect(detail.tracking).toEqual([
      { number: "1Z", url: "https://track", company: "UPS" },
    ]);
  });

  it("returns an empty tracking list when there is none", () => {
    const detail = mapOrderDetail({ name: "#1", fulfillments: { nodes: [{}] } })!;
    expect(detail.tracking).toEqual([]);
  });

  it("keeps Shopify's formatted address as given", () => {
    const detail = mapOrderDetail({
      name: "#1",
      shippingAddress: { formatted: ["1212 Broadway", "Somerville MA 02144"] },
    })!;
    expect(detail.shippingAddress).toHaveLength(2);
  });

  it("returns null for a missing order", () => {
    expect(mapOrderDetail(null)).toBeNull();
  });
});

describe("mapAddress", () => {
  it("marks the default address", () => {
    const address = mapAddress({ id: "a1", city: "Somerville" }, "a1");
    expect(address.isDefault).toBe(true);
  });

  it("does not mark others as default", () => {
    expect(mapAddress({ id: "a2" }, "a1").isDefault).toBe(false);
  });

  it("is not confused by a null default", () => {
    expect(mapAddress({ id: "a1" }, null).isDefault).toBe(false);
  });
});

describe("mapSubscription", () => {
  it("states cadence from the delivery policy, never a plan name", () => {
    const contract = mapSubscription({
      id: "s1",
      status: "ACTIVE",
      deliveryPolicy: { interval: "WEEK", intervalCount: 2 },
      lines: { nodes: [] },
    });
    expect(contract.cadence).toBe("Every 2 weeks");
  });

  it("says nothing about cadence when the contract states no policy", () => {
    expect(mapSubscription({ id: "s2", lines: { nodes: [] } }).cadence).toBeNull();
  });

  it("maps contract lines", () => {
    const contract = mapSubscription({
      id: "s3",
      lines: {
        nodes: [
          {
            id: "l1",
            name: "Dark Roast",
            quantity: 2,
            currentPrice: { amount: "17.00", currencyCode: "USD" },
          },
        ],
      },
    });
    expect(contract.lines[0]).toMatchObject({ name: "Dark Roast", quantity: 2 });
  });

  it("survives a contract with no lines connection at all", () => {
    expect(() => mapSubscription({ id: "s4" })).not.toThrow();
    expect(mapSubscription({ id: "s4" }).lines).toEqual([]);
  });

  it("defaults an unknown status rather than rendering undefined", () => {
    expect(mapSubscription({ id: "s5" }).status).toBe("UNKNOWN");
  });
});

describe("mapSubscription — management (§111)", () => {
  it("reads intervalCount as the API's Count object", () => {
    const contract = mapSubscription({
      id: "s6",
      status: "ACTIVE",
      deliveryPolicy: { interval: "MONTH", intervalCount: { count: 1 } },
    });
    expect(contract.cadence).not.toBeNull();
  });

  it("keeps only deliveries still ahead, with their skipped flag", () => {
    const contract = mapSubscription({
      id: "s7",
      status: "ACTIVE",
      upcomingBillingCycles: {
        nodes: [
          { cycleIndex: 3, billingAttemptExpectedDate: "2026-11-01T00:00:00Z", skipped: false, status: "BILLED" },
          { cycleIndex: 4, billingAttemptExpectedDate: "2026-12-01T00:00:00Z", skipped: true, status: "UNBILLED" },
          { cycleIndex: 5, billingAttemptExpectedDate: "2027-01-01T00:00:00Z", skipped: false, status: "UNBILLED" },
          { cycleIndex: 6, status: "UNBILLED" },
        ],
      },
    });
    expect(contract.upcoming).toEqual([
      { attemptId: null, date: "2026-12-01T00:00:00Z", skipped: true },
      { attemptId: null, date: "2027-01-01T00:00:00Z", skipped: false },
    ]);
  });

  it.each([
    ["ACTIVE", { pause: true, resume: false, cancel: true, skip: true }],
    ["PAUSED", { pause: false, resume: true, cancel: true, skip: false }],
    ["FAILED", { pause: false, resume: true, cancel: true, skip: false }],
    ["CANCELLED", { pause: false, resume: false, cancel: false, skip: false }],
    ["EXPIRED", { pause: false, resume: false, cancel: false, skip: false }],
    ["SOMETHING_NEW", { pause: false, resume: false, cancel: false, skip: false }],
  ])("%s offers only what Shopify accepts", (status, can) => {
    expect(mapSubscription({ id: "s8", status }).can).toEqual(can);
  });

  it("flags a failed last payment", () => {
    expect(mapSubscription({ id: "s9", lastPaymentStatus: "FAILED" }).lastPaymentFailed).toBe(true);
    expect(mapSubscription({ id: "s9", lastPaymentStatus: "SUCCEEDED" }).lastPaymentFailed).toBe(false);
  });

  it("maps a line's image", () => {
    const contract = mapSubscription({
      id: "s10",
      lines: { nodes: [{ id: "l", name: "Dark Roast", image: { url: "https://cdn.shopify.com/x.jpg", altText: null } }] },
    });
    expect(contract.lines[0].image?.url).toBe("https://cdn.shopify.com/x.jpg");
  });
});

describe("mapOrderDetail — cancellation and refunds (§111)", () => {
  it("reads cancellation, refunds and returns", () => {
    const order = mapOrderDetail({
      id: "o1",
      cancelledAt: "2026-11-02T00:00:00Z",
      cancelReason: "CUSTOMER",
      totalRefunded: { amount: "17.00", currencyCode: "USD" },
      returns: { nodes: [{ name: "#1001-R1", status: "OPEN" }] },
    })!;
    expect(order.cancelledAt).toBe("2026-11-02T00:00:00Z");
    expect(order.cancelReason).toBe("CUSTOMER");
    expect(order.refunded).toEqual({ amount: "17.00", currencyCode: "USD" });
    expect(order.returns).toEqual([{ name: "#1001-R1", status: "OPEN" }]);
  });

  it("shows no refund row for a zero refund", () => {
    const order = mapOrderDetail({
      id: "o2",
      totalRefunded: { amount: "0.0", currencyCode: "USD" },
    })!;
    expect(order.refunded).toBeNull();
    expect(order.returns).toEqual([]);
  });
});

describe("confirmsContractChange", () => {
  const id = "gid://shopify/SubscriptionContract/1";

  it("accepts the requested contract in the requested status", () => {
    expect(
      confirmsContractChange({ contract: { id, status: "CANCELLED" } }, id, "CANCELLED"),
    ).toBe(true);
  });

  it("rejects the contract still in its old state", () => {
    expect(
      confirmsContractChange({ contract: { id, status: "ACTIVE" } }, id, "CANCELLED"),
    ).toBe(false);
  });

  it("rejects a different contract", () => {
    expect(
      confirmsContractChange(
        { contract: { id: "gid://shopify/SubscriptionContract/2", status: "CANCELLED" } },
        id,
        "CANCELLED",
      ),
    ).toBe(false);
  });

  it("rejects a payload without a contract", () => {
    expect(confirmsContractChange({ contract: null }, id, "CANCELLED")).toBe(false);
    expect(confirmsContractChange(undefined, id, "CANCELLED")).toBe(false);
  });
});
