import "server-only";

import { env } from "@/lib/env";
import { getCustomerEnv } from "./env";
import type { CustomerTokens } from "./session-cookies";
import { requestTokens } from "./token-endpoint";

export { CustomerAuthError, refreshTokens } from "./token-endpoint";

/**
 * The OAuth 2.0 authorization-code flow with PKCE, against Shopify's
 * Customer Account API (plan.md §11.1).
 *
 * ## Unverified
 *
 * Every URL, parameter name and response field below comes from
 * Shopify's documentation. **No request has been made** — §103.2
 * records the decision to build without credentials. The shapes are
 * therefore assumptions, and they are isolated here and in
 * `client.ts` so that the first run with real credentials has one
 * place to correct. §104 lists what to check first.
 */

const SCOPES = "openid email customer-account-api:full";

/** The site's root URL with exactly one trailing slash. */
export function siteRoot(): string {
  return `${env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "")}/`;
}

export function callbackUrl(): string {
  return `${env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")}/account/callback`;
}

export function authorizationUrl({
  state,
  nonce,
  codeChallenge,
}: {
  state: string;
  nonce: string;
  codeChallenge: string;
}): string {
  const { SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID, SHOPIFY_CUSTOMER_ACCOUNT_URL } =
    getCustomerEnv();

  const url = new URL(`${SHOPIFY_CUSTOMER_ACCOUNT_URL.authBase}/oauth/authorize`);
  url.searchParams.set("client_id", SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("redirect_uri", callbackUrl());
  url.searchParams.set("scope", SCOPES);
  url.searchParams.set("state", state);
  url.searchParams.set("nonce", nonce);
  url.searchParams.set("code_challenge", codeChallenge);
  url.searchParams.set("code_challenge_method", "S256");
  return url.toString();
}

export async function exchangeCodeForTokens({
  code,
  codeVerifier,
}: {
  code: string;
  codeVerifier: string;
}): Promise<CustomerTokens> {
  const { SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID } = getCustomerEnv();

  return requestTokens(
    new URLSearchParams({
      grant_type: "authorization_code",
      client_id: SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID,
      redirect_uri: callbackUrl(),
      code,
      code_verifier: codeVerifier,
    }),
  );
}

/**
 * Shopify's own logout, which ends the session on their side too.
 * Clearing our cookies alone would leave the customer signed in at
 * Shopify and silently signed back in on the next login attempt —
 * which is not what anyone means by "log out" (§11.1).
 */
export function logoutUrl(idToken: string | null): string {
  const { SHOPIFY_CUSTOMER_ACCOUNT_URL } = getCustomerEnv();
  const url = new URL(`${SHOPIFY_CUSTOMER_ACCOUNT_URL.authBase}/logout`);
  if (idToken) url.searchParams.set("id_token_hint", idToken);
  // Shopify matches this against the Logout URI registered in the
  // Headless channel *exactly*. The site root is registered with its
  // trailing slash (https://example.com/), so it is sent with one.
  url.searchParams.set("post_logout_redirect_uri", siteRoot());
  return url.toString();
}
