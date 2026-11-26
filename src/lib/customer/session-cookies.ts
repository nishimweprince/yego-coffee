/**
 * The customer session's cookies: names, lifetimes and options.
 *
 * Kept free of `next/headers` and `server-only` so that both the
 * proxy (which refreshes tokens before a page renders, and can only
 * write cookies through `NextResponse`) and `session.ts` (which writes
 * them through `cookies()` in Route Handlers and Server Actions) set
 * exactly the same cookies.
 */

export const ACCESS_TOKEN = "yego_customer_at";
export const REFRESH_TOKEN = "yego_customer_rt";
export const ID_TOKEN = "yego_customer_it";
export const EXPIRES_AT = "yego_customer_exp";

export const REFRESH_MAX_AGE = 60 * 60 * 24 * 30;

export type CustomerTokens = {
  accessToken: string;
  refreshToken: string;
  idToken: string | null;
  /** Epoch milliseconds. */
  expiresAt: number;
};

export type CookieOptions = {
  httpOnly: true;
  secure: boolean;
  sameSite: "lax";
  path: "/";
  maxAge: number;
};

export type CookieWrite = { name: string; value: string; options: CookieOptions };

/**
 * The cookies that store a set of tokens.
 *
 * The access token's cookie expires with the token itself, so a stale
 * one is never presented as if it were usable. An absent id token
 * leaves the existing one alone: Shopify's refresh response does not
 * always carry one, and logout needs it.
 */
export function sessionCookieWrites(
  tokens: CustomerTokens,
  secure: boolean,
  now = Date.now(),
): CookieWrite[] {
  const base = {
    httpOnly: true as const,
    secure,
    // `lax` still sends the cookie on the top-level redirect back from
    // Shopify, which is exactly the navigation the callback depends on.
    sameSite: "lax" as const,
    path: "/" as const,
  };
  const accessMaxAge = Math.max(0, Math.floor((tokens.expiresAt - now) / 1000));

  return [
    { name: ACCESS_TOKEN, value: tokens.accessToken, options: { ...base, maxAge: accessMaxAge } },
    { name: REFRESH_TOKEN, value: tokens.refreshToken, options: { ...base, maxAge: REFRESH_MAX_AGE } },
    { name: EXPIRES_AT, value: String(tokens.expiresAt), options: { ...base, maxAge: REFRESH_MAX_AGE } },
    ...(tokens.idToken
      ? [{ name: ID_TOKEN, value: tokens.idToken, options: { ...base, maxAge: REFRESH_MAX_AGE } }]
      : []),
  ];
}

/**
 * Whether the stored access token can still be used. `expiresAt`
 * already carries a 60-second margin (see `token-endpoint.ts`).
 */
export function accessTokenUsable(
  accessToken: string | undefined,
  expiresAt: number,
  now = Date.now(),
): boolean {
  return Boolean(accessToken) && expiresAt > now;
}
