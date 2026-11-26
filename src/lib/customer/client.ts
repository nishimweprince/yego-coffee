import "server-only";

import { getCustomerEnv } from "./env";
import { CustomerAuthError } from "./auth";
import { accessTokenUsable } from "./session-cookies";
import { readTokens } from "./session";

/**
 * The authenticated Customer Account API transport (plan.md §11.1,
 * §21.1, §63).
 *
 * Everything authenticated goes through here, so token refresh,
 * error shape and the "never cache customer data" rule each live in
 * one place.
 *
 * §63: customer data is private and must never enter a shared cache.
 * Every request is `no-store`. There is no tag, no revalidate, and no
 * circumstance in which one belongs here.
 *
 * ## Unverified
 * No request has ever been made (§103.2). The endpoint shape and the
 * error envelope are from Shopify's documentation.
 */

const API_VERSION = "2026-07";

export class CustomerApiError extends Error {
  constructor(
    readonly operation: string,
    readonly errors: Array<{ message: string }>,
  ) {
    super(`${operation}: ${errors.map((e) => e.message).join("; ")}`);
    this.name = "CustomerApiError";
  }
}

/**
 * The access token, or null when there is none that can be used.
 *
 * Refreshing is the proxy's job (`src/proxy.ts`): it runs before every
 * /account page and Server Action and, unlike a Server Component, can
 * write the new cookies. So by the time this runs, a refreshable
 * session already has a fresh token. Null means the session is over,
 * which callers treat as "sign in", not as an error.
 */
async function currentAccessToken(): Promise<string | null> {
  const tokens = await readTokens();
  if (!tokens) return null;
  return accessTokenUsable(tokens.accessToken, tokens.expiresAt)
    ? tokens.accessToken
    : null;
}

export async function customerRequest<T>({
  operation,
  query,
  variables,
}: {
  operation: string;
  query: string;
  variables?: Record<string, unknown>;
}): Promise<T | null> {
  const accessToken = await currentAccessToken();
  if (!accessToken) return null;

  const { SHOPIFY_CUSTOMER_ACCOUNT_URL } = getCustomerEnv();
  const endpoint = `${SHOPIFY_CUSTOMER_ACCOUNT_URL.apiBase}/${API_VERSION}/graphql`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: accessToken,
    },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });

  if (response.status === 401) {
    // The token was rejected despite looking valid. Treat it as signed
    // out rather than retrying into a loop.
    return null;
  }

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    console.error(`Customer API ${operation} failed`, response.status, body.slice(0, 300));
    throw new CustomerApiError(operation, [
      { message: `HTTP ${response.status}` },
    ]);
  }

  const payload = (await response.json()) as {
    data?: T;
    errors?: Array<{ message: string }>;
  };

  if (payload.errors?.length) {
    throw new CustomerApiError(operation, payload.errors);
  }

  return payload.data ?? null;
}

export { CustomerAuthError };
