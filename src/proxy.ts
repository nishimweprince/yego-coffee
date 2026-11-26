import { NextResponse, type NextRequest } from "next/server";
import { hasCustomerAccountCredentials } from "@/lib/customer/env";
import {
  ACCESS_TOKEN,
  EXPIRES_AT,
  REFRESH_TOKEN,
  accessTokenUsable,
  sessionCookieWrites,
} from "@/lib/customer/session-cookies";
import { refreshTokens } from "@/lib/customer/token-endpoint";

/**
 * The account auth boundary, at the HTTP level (plan.md §11.1, §63).
 *
 * `requireCustomerSession()` in each page is the real check, but it
 * runs *during* rendering: by the time it calls `redirect()`, the
 * account layout has already streamed, so the response is a 200 with
 * a client-side redirect rather than an HTTP one. No customer data
 * leaks — the page body never renders — but an auth boundary should
 * not depend on the order in which a tree happens to stream.
 *
 * This decides before anything renders. It is a *presence* check on
 * the session cookie, deliberately: middleware cannot validate a token
 * without a network call, and pretending otherwise would put a
 * security decision somewhere it cannot be made. Authorisation stays
 * where it belongs — Shopify scopes every response to the token, and
 * the page guard and Server Actions re-check the session (§11.7).
 *
 * So: middleware turns away visitors with no session at all; the
 * server turns away everyone else who should not be there.
 *
 * ## Refreshing here, not in the page
 *
 * The access token lives about an hour; the refresh token a month. A
 * Server Component cannot write cookies, so a refresh during render
 * was thrown away, and an expired access token showed "Accounts aren't
 * available yet". The proxy can write cookies, so it refreshes before
 * the page renders: the new tokens go onto the request (this render
 * sees them) and onto the response (the browser keeps them).
 *
 * It also passes the path to the render as `x-yego-pathname`, so a
 * read that finds the session gone can send the customer to sign in
 * and back to the same page (`guard.ts`).
 */
export const PATHNAME_HEADER = "x-yego-pathname";

/** Routes under /account that must stay reachable signed out. */
const PUBLIC_ACCOUNT_PATHS = [
  "/account/login",
  "/account/callback",
  "/account/logout",
  "/account/signin-failed",
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_ACCOUNT_PATHS.some((path) => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  /*
   * With customer accounts unconfigured there is nothing to sign in
   * to, and sending someone to a login route that answers "not
   * configured" turns a nav click into a raw error. The page explains
   * it properly instead (§104) — so this boundary only guards a
   * feature that exists.
   */
  if (!hasCustomerAccountCredentials()) {
    return NextResponse.next();
  }

  const refreshToken = request.cookies.get(REFRESH_TOKEN)?.value;
  if (!refreshToken) return toLogin(request);

  request.headers.set(PATHNAME_HEADER, pathname + request.nextUrl.search);

  const expiresAt = Number(request.cookies.get(EXPIRES_AT)?.value ?? 0);
  if (accessTokenUsable(request.cookies.get(ACCESS_TOKEN)?.value, expiresAt)) {
    return NextResponse.next({ request: { headers: request.headers } });
  }

  let writes;
  try {
    writes = sessionCookieWrites(
      await refreshTokens(refreshToken),
      request.nextUrl.protocol === "https:" ||
        request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() === "https",
    );
  } catch {
    // Shopify no longer honours the refresh token, or could not be
    // reached. Either way the page's own read finds no usable token
    // and sends the customer to sign in, back to this path. Cookies
    // are left alone: a parallel request may have just rotated them.
    return NextResponse.next({ request: { headers: request.headers } });
  }

  for (const { name, value } of writes) request.cookies.set(name, value);
  // `request.cookies.set` rewrites the Cookie header in place.
  const response = NextResponse.next({ request: { headers: request.headers } });
  for (const { name, value, options } of writes) {
    response.cookies.set(name, value, options);
  }
  return response;
}

function toLogin(request: NextRequest) {
  const login = new URL("/account/login", request.url);
  login.searchParams.set(
    "returnTo",
    request.nextUrl.pathname + request.nextUrl.search,
  );
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/account/:path*"],
};
