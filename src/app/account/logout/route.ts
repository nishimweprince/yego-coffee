import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/env";
import { logoutUrl } from "@/lib/customer/auth";
import { hasCustomerAccountCredentials } from "@/lib/customer/env";
import { clearSession, readTokens } from "@/lib/customer/session";

/**
 * Signs out (plan.md §11.1: "logout must clear local application auth
 * state appropriately").
 *
 * Local cookies are cleared *and* Shopify's session is ended. Clearing
 * only ours would leave the customer signed in at Shopify, so the next
 * "sign in" would silently return them to the same account without a
 * password — which is not what anyone means by logging out, and is
 * actively wrong on a shared computer.
 *
 * POST only: a GET logout can be triggered by any image tag on any
 * page (§39, CSRF).
 *
 * ## Handing off to Shopify with a page, not a redirect
 *
 * CSP `form-action` governs *every* redirect that follows a form
 * submission, not just the first. A 303 to Shopify's logout put
 * Shopify's whole redirect chain under it, and any hop to a host not on
 * the list was silently blocked: the customer stayed on /account with
 * their cookies already cleared, and only a refresh sent them to sign
 * in. So the POST answers with a tiny page whose meta refresh navigates
 * to Shopify. That is an ordinary navigation, outside `form-action`,
 * and needs no script.
 *
 * Redirects are **303 See Other**, never NextResponse's default 307: a
 * 307 repeats the POST at the new address, and `/` answers that 405.
 */
const SEE_OTHER = 303;

/**
 * Read once by `FlashNotice` on the next page, which says "You're
 * signed out." It cannot travel in the URL: Shopify returns the
 * customer to the registered Logout URI, which is the bare site root.
 * Not httpOnly, so the notice can read and clear it; it holds no data.
 */
export const FLASH_COOKIE = "yego_flash";

function withFlash(response: NextResponse): NextResponse {
  response.cookies.set(FLASH_COOKIE, "signed-out", {
    path: "/",
    maxAge: 60,
    sameSite: "lax",
    secure: env.NEXT_PUBLIC_SITE_URL.startsWith("https:"),
  });
  return response;
}

function escapeAttribute(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function handOff(url: string): NextResponse {
  const href = escapeAttribute(url);
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0;url=${href}">
<title>Signing you out</title>
</head>
<body>
<p>Signing you out… <a href="${href}">Continue</a></p>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      // The id token rides in the URL; it must not leak as a Referer.
      "Referrer-Policy": "no-referrer",
    },
  });
}

export async function POST() {
  const tokens = await readTokens();
  await clearSession();

  if (!hasCustomerAccountCredentials() || !tokens?.idToken) {
    return withFlash(
      NextResponse.redirect(new URL("/", env.NEXT_PUBLIC_SITE_URL), SEE_OTHER),
    );
  }

  return withFlash(handOff(logoutUrl(tokens.idToken)));
}

/** A GET lands somewhere sensible rather than 405-ing a real person. */
export async function GET(request: NextRequest) {
  return NextResponse.redirect(new URL("/account", request.nextUrl.origin));
}
