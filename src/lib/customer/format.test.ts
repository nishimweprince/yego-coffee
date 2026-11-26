import { describe, expect, it } from "vitest";
import {
  deliveryTotal,
  formatLongDate,
  humanise,
  orderStatusLabel,
  subscriptionDisplay,
} from "./format";

describe("account formatting (§111)", () => {
  it("humanises without renaming", () => {
    expect(humanise("PARTIALLY_FULFILLED")).toBe("Partially fulfilled");
    expect(humanise(null)).toBe("Unknown");
  });

  it("says nothing for an unreadable date", () => {
    expect(formatLongDate(null)).toBeNull();
    expect(formatLongDate("not a date")).toBeNull();
    expect(formatLongDate("2026-11-10T12:00:00Z")).toMatch(/November 10, 2026/);
  });

  it.each([
    [{ cancelledAt: "2026-11-01", fulfillmentStatus: "SUCCESS" }, "Cancelled"],
    [{ cancelledAt: null, fulfillmentStatus: null }, "Unfulfilled"],
    [{ cancelledAt: null, fulfillmentStatus: "SUCCESS" }, "Fulfilled"],
    [{ cancelledAt: null, fulfillmentStatus: "OPEN" }, "Open"],
  ])("%o → %s", (order, label) => {
    expect(orderStatusLabel(order)).toBe(label);
  });
});

describe("subscriptionDisplay", () => {
  it.each([
    ["Medium Roast - Monthly Subscription - 12 oz / Whole Bean", "12 oz / Whole Bean", "Medium Roast", "12 oz · Whole bean"],
    ["Dark Roast - Bi-Monthly Subscription - 12 oz / Ground", "12 oz / Ground", "Dark Roast", "12 oz · Ground"],
    ["5 lb Bag - Monthly Subscription - Medium", "Medium", "5 lb Bag", "Medium"],
    ["Roaster's Choice - Two Bags Subscription - 12 oz / Whole Bean", "12 oz / Whole Bean", "Roaster's Choice - Two Bags", "12 oz · Whole bean"],
    ["Monthly Drop - 12 oz / Whole Bean", "12 oz / Whole Bean", "Monthly Drop", "12 oz · Whole bean"],
    ["Dark Roast – Monthly Subscription – 12 oz / Whole bean", "12 oz / Whole bean", "Dark Roast", "12 oz · Whole bean"],
  ])("%s", (raw, variant, name, detail) => {
    expect(subscriptionDisplay({ name: raw, variantTitle: variant })).toEqual({ name, detail });
  });

  it("keeps a name it cannot simplify, and no detail without a variant", () => {
    expect(subscriptionDisplay({ name: "Gift Box", variantTitle: null })).toEqual({
      name: "Gift Box",
      detail: null,
    });
  });
});

describe("deliveryTotal", () => {
  const usd = (amount: string) => ({ amount, currencyCode: "USD" });

  it("adds each line times its quantity, plus shipping", () => {
    expect(
      deliveryTotal(
        [
          { quantity: 1, price: usd("17.00") },
          { quantity: 2, price: usd("19.10") },
        ],
        usd("8.00"),
      ),
    ).toEqual(usd("63.20"));
  });

  it("refuses to total with a missing price or mixed currencies", () => {
    expect(deliveryTotal([{ quantity: 1, price: null }], usd("8.00"))).toBeNull();
    expect(
      deliveryTotal([{ quantity: 1, price: usd("1.00") }], { amount: "1.00", currencyCode: "EUR" }),
    ).toBeNull();
  });
});
