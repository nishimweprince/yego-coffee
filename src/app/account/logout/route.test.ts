// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Signing out (plan.md §11.1). The regressions this guards:
 *
 * - The route redirected with 307, so the browser re-POSTed to `/`
 *   (405) or to Shopify's logout endpoint.
 * - The route 303'd to Shopify, which put Shopify's redirect chain under
 *   CSP `form-action`; a blocked hop left the customer on /account with
 *   their session already cleared. Shopify is now reached by a meta
 *   refresh from a page, not by a redirect.
 */

vi.mock("server-only", () => ({}));

const tokens = vi.fn();
const clear = vi.fn();

vi.mock("@/lib/customer/session", () => ({
  readTokens: () => tokens(),
  clearSession: () => clear(),
}));
vi.mock("@/lib/env", () => ({
  env: { NEXT_PUBLIC_SITE_URL: "https://yego.example" },
}));
vi.mock("@/lib/customer/env", () => ({
  hasCustomerAccountCredentials: () => true,
  getCustomerEnv: () => ({
    SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID: "client",
    SHOPIFY_CUSTOMER_ACCOUNT_URL: {
      shopId: "1",
      authBase: "https://shopify.com/authentication/1",
      apiBase: "https://shopify.com/1/account/customer/api",
      accountUrl: "https://shopify.com/1/account",
    },
  }),
}));

const { POST } = await import("./route");

describe("POST /account/logout", () => {
  beforeEach(() => {
    tokens.mockReset();
    clear.mockReset();
  });

  it("hands off to Shopify's logout with a page, outside form-action", async () => {
    tokens.mockResolvedValue({
      accessToken: "a",
      refreshToken: "r",
      idToken: "id-token",
      expiresAt: 0,
    });

    const response = await POST();
    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("content-type")).toContain("text/html");
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(response.headers.get("referrer-policy")).toBe("no-referrer");
    expect(clear).toHaveBeenCalledOnce();

    const body = await response.text();
    const refresh = /<meta http-equiv="refresh" content="0;url=([^"]+)">/.exec(body);
    expect(refresh).not.toBeNull();
    const href = refresh![1].replace(/&amp;/g, "&");
    expect(body).toContain(`<a href="${refresh![1]}">`);

    const location = new URL(href);
    expect(location.origin + location.pathname).toBe(
      "https://shopify.com/authentication/1/logout",
    );
    expect(location.searchParams.get("id_token_hint")).toBe("id-token");
    // Matched exactly against the Logout URI registered in Shopify.
    expect(location.searchParams.get("post_logout_redirect_uri")).toBe(
      "https://yego.example/",
    );
    // The next page says "You're signed out." — the flash cannot ride
    // in the URL, because Shopify returns to the bare registered root.
    expect(response.cookies.get("yego_flash")?.value).toBe("signed-out");
  });

  it("goes home with a 303 when there is no Shopify session to end", async () => {
    tokens.mockResolvedValue(null);

    const response = await POST();
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("https://yego.example/");
    expect(clear).toHaveBeenCalledOnce();
    expect(response.cookies.get("yego_flash")?.value).toBe("signed-out");
  });
});
