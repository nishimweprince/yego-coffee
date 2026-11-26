import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { sanitiseReturnTo } from "./return-to";
import { readTokens } from "./session";

/** Set by `src/proxy.ts` on every /account request. */
const PATHNAME_HEADER = "x-yego-pathname";

/**
 * The account auth boundary (plan.md §11.1, §63).
 *
 * Called at the top of every account page. Two things make it a real
 * boundary rather than decoration:
 *
 *   - it runs on the server, before anything renders, so no customer
 *     data is ever sent to an unauthenticated browser;
 *   - it redirects rather than rendering an empty page, so there is no
 *     "logged out" state of an account page that could leak structure.
 *
 * §63 also requires that these pages are never statically cached. The
 * cookie read makes each of them dynamic by construction, and the
 * Customer Account client sends `no-store` on every request.
 */
export async function requireCustomerSession(returnTo: string): Promise<void> {
  const tokens = await readTokens();
  if (!tokens) {
    redirect(`/account/login?returnTo=${encodeURIComponent(returnTo)}`);
  }
}

/**
 * The session ended mid-visit: the access token expired and could not
 * be refreshed, or Shopify rejected it. Send the customer to sign in
 * and back to the page they were on — never render "Accounts aren't
 * available yet", which is the copy for an unconfigured store.
 */
export async function signInAgain(): Promise<never> {
  const path = (await headers()).get(PATHNAME_HEADER);
  redirect(
    `/account/login?returnTo=${encodeURIComponent(sanitiseReturnTo(path))}`,
  );
}
