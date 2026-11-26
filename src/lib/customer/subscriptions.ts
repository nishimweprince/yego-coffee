import "server-only";

import { hasSeal } from "@/lib/env";
import { getCustomerSealRecord, getCustomerSealRecords } from "@/lib/seal/subscriptions";
import { getSubscription, getSubscriptions } from "./account";
import { isContractGid } from "./validation";
import type { SubscriptionContract } from "./types";

/**
 * The account pages' one entry point for subscriptions (plan.md §112).
 *
 * Seal is the source of truth: it runs the subscriptions, and Shopify's
 * contract status can disagree with it (a subscription open in Seal
 * showed as Cancelled here). When Seal is configured, everything the
 * customer sees comes from Seal. Without it, Shopify's contracts are
 * shown read-only — and changes are sent to Seal's portal, never made
 * here.
 */
export async function listSubscriptions(): Promise<SubscriptionContract[] | null> {
  if (hasSeal()) return (await getCustomerSealRecords()).map((record) => record.view);
  return getSubscriptions();
}

export async function findSubscription(id: string): Promise<SubscriptionContract | null> {
  if (hasSeal()) return (await getCustomerSealRecord(id))?.view ?? null;
  // A `seal-<id>` key has no Shopify contract to fall back to.
  return isContractGid(id) ? getSubscription(id) : null;
}
