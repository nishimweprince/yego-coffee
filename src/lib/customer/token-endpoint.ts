import { getCustomerEnv } from "./env";
import type { CustomerTokens } from "./session-cookies";

/**
 * Shopify's Customer Account token endpoint (plan.md §11.1).
 *
 * Deliberately free of `server-only` and `next/headers`, so the proxy
 * can refresh an expired access token before a page renders. The
 * functions themselves only ever run on the server; the client id is
 * not a secret (this is a public PKCE client).
 */

export class CustomerAuthError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "CustomerAuthError";
  }
}

type TokenResponse = {
  access_token: string;
  expires_in: number;
  refresh_token: string;
  id_token?: string;
  error?: string;
  error_description?: string;
};

export async function requestTokens(body: URLSearchParams): Promise<CustomerTokens> {
  const { SHOPIFY_CUSTOMER_ACCOUNT_URL } = getCustomerEnv();

  const response = await fetch(`${SHOPIFY_CUSTOMER_ACCOUNT_URL.authBase}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    // Never cached: these are single-use credentials.
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => null)) as
    | TokenResponse
    | null;

  if (!response.ok || !payload?.access_token) {
    // Shopify's description can name the client and the redirect URI;
    // it is logged, never shown (§39).
    console.error("Customer token exchange failed", {
      status: response.status,
      error: payload?.error,
      description: payload?.error_description,
    });
    throw new CustomerAuthError(
      "Could not complete sign-in.",
      response.status,
    );
  }

  return {
    accessToken: payload.access_token,
    refreshToken: payload.refresh_token,
    idToken: payload.id_token ?? null,
    // A small safety margin, so a token is refreshed slightly before
    // it expires rather than one request after.
    expiresAt: Date.now() + Math.max(0, payload.expires_in - 60) * 1000,
  };
}

export async function refreshTokens(
  refreshToken: string,
): Promise<CustomerTokens> {
  const { SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID } = getCustomerEnv();

  return requestTokens(
    new URLSearchParams({
      grant_type: "refresh_token",
      client_id: SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID,
      refresh_token: refreshToken,
    }),
  );
}

/**
 * The claims of an id token, or null when it cannot be read.
 *
 * The token arrives straight from Shopify's token endpoint over TLS,
 * on a back-channel request this server made, so its signature is not
 * re-verified here. Claims are used for two things only: the nonce
 * check at sign-in, and showing the customer their own email.
 */
export function idTokenClaims(idToken: string): Record<string, unknown> | null {
  const [, payload] = idToken.split(".");
  if (!payload) return null;
  try {
    const claims: unknown = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    );
    return claims && typeof claims === "object"
      ? (claims as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/**
 * The `nonce` claim, or null. A second, independent guard that the
 * token belongs to *this* sign-in attempt (OIDC Core §3.1.3.7).
 */
export function idTokenNonce(idToken: string): string | null {
  const nonce = idTokenClaims(idToken)?.nonce;
  return typeof nonce === "string" ? nonce : null;
}
