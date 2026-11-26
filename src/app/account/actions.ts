"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { customerRequest } from "@/lib/customer/client";
import type { SubscriptionStatus } from "@/lib/customer/types";
import {
  ADDRESS_CREATE_MUTATION,
  ADDRESS_DELETE_MUTATION,
  ADDRESS_UPDATE_MUTATION,
  PROFILE_UPDATE_MUTATION,
} from "@/lib/customer/queries";
import { SIGNED_OUT, type ActionResult } from "@/lib/customer/action-result";
import { readTokens } from "@/lib/customer/session";
import { hasSeal } from "@/lib/env";
import { sealRequest } from "@/lib/seal/client";
import { getCustomerSealRecord, getSealSubscription } from "@/lib/seal/subscriptions";
import {
  AddressSchema,
  BillingCycleSchema,
  ProfileSchema,
  ShopifyIdSchema,
  SubscriptionContractIdSchema,
} from "@/lib/customer/validation";

/**
 * Account mutations (plan.md §11.7, §24).
 *
 * §11.7's requirements, and where each is met:
 *
 *   authenticated customer   `readTokens()` here, and the API rejects
 *                            an absent or expired token besides
 *   server-side authorization  every action re-checks the session; a
 *                            form post is not evidence of one
 *   validated ownership      no action takes a customer id, and the
 *                            only id accepted — an address — is
 *                            shape-checked and then handed to an API
 *                            scoped to this customer's own addresses
 *   confirmation on destructive actions   the delete form asks first
 *   optimistic UI only when rollback is safe   there is none here; an
 *                            address that appears saved and was not is
 *                            worse than a half-second wait
 *   clear success/error states   returned, not thrown
 */

export type { ActionResult } from "@/lib/customer/action-result";

async function requireSession(): Promise<boolean> {
  return (await readTokens()) !== null;
}

/** Shopify returns userErrors alongside the payload; surface them. */
function userErrorsOf(payload: unknown, key: string): ActionResult | null {
  const root = (payload as Record<string, unknown> | null)?.[key] as
    | { userErrors?: Array<{ field?: string[] | null; message: string }> }
    | undefined;

  const errors = root?.userErrors ?? [];
  if (errors.length === 0) return null;

  const fieldErrors: Record<string, string> = {};
  for (const error of errors) {
    const field = error.field?.at(-1);
    if (field) fieldErrors[field] = error.message;
  }

  return {
    ok: false,
    message: errors[0].message,
    ...(Object.keys(fieldErrors).length ? { fieldErrors } : {}),
  };
}

function failed(error: unknown): ActionResult {
  console.error(error);
  return {
    ok: false,
    message: "We couldn't save that. Please try again.",
  };
}

export async function updateProfileAction(
  input: unknown,
): Promise<ActionResult> {
  if (!(await requireSession())) return SIGNED_OUT;

  const parsed = ProfileSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const data = await customerRequest<Record<string, unknown>>({
      operation: "CustomerUpdate",
      query: PROFILE_UPDATE_MUTATION,
      variables: { input: parsed.data },
    });
    if (!data) return SIGNED_OUT;

    const userError = userErrorsOf(data, "customerUpdate");
    if (userError) return userError;

    revalidatePath("/account");
    revalidatePath("/account/profile");
    return { ok: true };
  } catch (error) {
    return failed(error);
  }
}

export async function createAddressAction(
  input: unknown,
): Promise<ActionResult> {
  if (!(await requireSession())) return SIGNED_OUT;

  const parsed = AddressSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid address",
    };
  }

  const { setAsDefault, ...address } = parsed.data;

  try {
    const data = await customerRequest<Record<string, unknown>>({
      operation: "CustomerAddressCreate",
      query: ADDRESS_CREATE_MUTATION,
      variables: { address, defaultAddress: Boolean(setAsDefault) },
    });
    if (!data) return SIGNED_OUT;

    const userError = userErrorsOf(data, "customerAddressCreate");
    if (userError) return userError;

    revalidatePath("/account/addresses");
    return { ok: true };
  } catch (error) {
    return failed(error);
  }
}

export async function updateAddressAction(
  addressId: unknown,
  input: unknown,
): Promise<ActionResult> {
  if (!(await requireSession())) return SIGNED_OUT;

  const id = ShopifyIdSchema.safeParse(addressId);
  const parsed = AddressSchema.safeParse(input);
  if (!id.success || !parsed.success) {
    return {
      ok: false,
      message: parsed.success
        ? "That address could not be identified."
        : (parsed.error.issues[0]?.message ?? "Invalid address"),
    };
  }

  const { setAsDefault, ...address } = parsed.data;

  try {
    const data = await customerRequest<Record<string, unknown>>({
      operation: "CustomerAddressUpdate",
      query: ADDRESS_UPDATE_MUTATION,
      variables: {
        addressId: id.data,
        address,
        defaultAddress: Boolean(setAsDefault),
      },
    });
    if (!data) return SIGNED_OUT;

    const userError = userErrorsOf(data, "customerAddressUpdate");
    if (userError) return userError;

    revalidatePath("/account/addresses");
    return { ok: true };
  } catch (error) {
    return failed(error);
  }
}

export async function deleteAddressAction(
  addressId: unknown,
): Promise<ActionResult> {
  if (!(await requireSession())) return SIGNED_OUT;

  const id = ShopifyIdSchema.safeParse(addressId);
  if (!id.success) {
    return { ok: false, message: "That address could not be identified." };
  }

  try {
    const data = await customerRequest<Record<string, unknown>>({
      operation: "CustomerAddressDelete",
      query: ADDRESS_DELETE_MUTATION,
      variables: { addressId: id.data },
    });
    if (!data) return SIGNED_OUT;

    const userError = userErrorsOf(data, "customerAddressDelete");
    if (userError) return userError;

    revalidatePath("/account/addresses");
    return { ok: true };
  } catch (error) {
    return failed(error);
  }
}

/*
 * Subscription changes (§111, §112).
 *
 * Every change goes through Seal, which runs the subscriptions. Writing
 * to Shopify's contracts directly is what left Seal and the site
 * disagreeing, so there is no Shopify fallback: without Seal, the page
 * sends the customer to Seal's portal instead of offering controls.
 *
 * The rules:
 *   - the browser sends only the contract gid (and a delivery id); the
 *     Seal record is found server-side through the ownership check in
 *     `getCustomerSealRecord`, so another customer's id finds nothing;
 *   - a delivery id must be one of *that* subscription's upcoming ones;
 *   - nothing is reported as done until a fresh read from Seal shows
 *     the change. A pause that appeared to work and did not is the
 *     outcome §104.6 was right to fear.
 */

const SUBSCRIPTION_FAILED: ActionResult = {
  ok: false,
  message:
    "We couldn't change your subscription just now. Nothing has changed. " +
    "Please try again, or email francois@yegocoffee.com and we'll do it for you.",
};

const NOT_FOUND: ActionResult = {
  ok: false,
  message: "That subscription could not be identified.",
};

const NOT_HERE: ActionResult = {
  ok: false,
  message:
    "Subscription changes aren't available here right now. " +
    "Email francois@yegocoffee.com and we'll do it for you.",
};

function refreshAccount() {
  // The overview, the list and the detail page all show subscription state.
  revalidatePath("/account", "layout");
}

type StatusChange = { action: "pause" | "resume" | "cancel"; expect: SubscriptionStatus };

const PAUSE: StatusChange = { action: "pause", expect: "PAUSED" };
const RESUME: StatusChange = { action: "resume", expect: "ACTIVE" };
const CANCEL: StatusChange = { action: "cancel", expect: "CANCELLED" };

async function changeStatus(change: StatusChange, contractId: unknown): Promise<ActionResult> {
  if (!(await requireSession())) return SIGNED_OUT;
  if (!hasSeal()) return NOT_HERE;

  const id = SubscriptionContractIdSchema.safeParse(contractId);
  if (!id.success) return NOT_FOUND;

  try {
    const record = await getCustomerSealRecord(id.data);
    if (!record) return NOT_FOUND;

    await sealRequest({
      method: "PUT",
      path: "subscription",
      body: { id: record.sealId, action: change.action },
    });

    const after = await getSealSubscription(record.sealId);
    if (after.status?.toUpperCase() !== change.expect) {
      console.error(`Seal ${change.action}: status is ${after.status}, expected ${change.expect}`, {
        sealId: record.sealId,
      });
      return SUBSCRIPTION_FAILED;
    }

    refreshAccount();
    return { ok: true };
  } catch (error) {
    // A sign-in redirect from an ended session is not a failure.
    unstable_rethrow(error);
    console.error(error);
    return SUBSCRIPTION_FAILED;
  }
}

export async function pauseSubscriptionAction(contractId: unknown): Promise<ActionResult> {
  return changeStatus(PAUSE, contractId);
}

export async function resumeSubscriptionAction(contractId: unknown): Promise<ActionResult> {
  return changeStatus(RESUME, contractId);
}

/** The page asks for confirmation before calling this (§11.7). */
export async function cancelSubscriptionAction(contractId: unknown): Promise<ActionResult> {
  return changeStatus(CANCEL, contractId);
}

async function changeDelivery(skip: boolean, input: unknown): Promise<ActionResult> {
  if (!(await requireSession())) return SIGNED_OUT;
  if (!hasSeal()) return NOT_HERE;

  const parsed = BillingCycleSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "That delivery could not be identified." };
  }

  try {
    const record = await getCustomerSealRecord(parsed.data.contractId);
    if (!record) return NOT_FOUND;

    // Only this subscription's own upcoming deliveries can be changed.
    const delivery = record.view.upcoming.find((c) => c.attemptId === parsed.data.attemptId);
    if (!delivery) {
      return { ok: false, message: "That delivery could not be identified." };
    }

    await sealRequest({
      method: "PUT",
      path: "subscription-billing-attempt",
      body: {
        id: parsed.data.attemptId,
        subscription_id: record.sealId,
        action: skip ? "skip" : "unskip",
      },
    });

    const after = await getSealSubscription(record.sealId);
    const attempt = after.billing_attempts?.find((a) => a.id === parsed.data.attemptId);
    if (!attempt || Boolean(attempt.skipped_on) !== skip) {
      console.error(`Seal ${skip ? "skip" : "unskip"} was not confirmed`, {
        sealId: record.sealId,
        attemptId: parsed.data.attemptId,
      });
      return SUBSCRIPTION_FAILED;
    }

    refreshAccount();
    return { ok: true };
  } catch (error) {
    // A sign-in redirect from an ended session is not a failure.
    unstable_rethrow(error);
    console.error(error);
    return SUBSCRIPTION_FAILED;
  }
}

export async function skipDeliveryAction(input: unknown): Promise<ActionResult> {
  return changeDelivery(true, input);
}

export async function unskipDeliveryAction(input: unknown): Promise<ActionResult> {
  return changeDelivery(false, input);
}
