// @vitest-environment node
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The account proxy (plan.md §11.1). The regression this guards: an
 * expired access token was refreshed during render, where cookies
 * cannot be written, so the refresh was lost and the page said
 * "Accounts aren't available yet". The proxy now refreshes first.
 */

const configured = vi.fn(() => true);
const refresh = vi.fn();

vi.mock("@/lib/customer/env", () => ({
  hasCustomerAccountCredentials: () => configured(),
}));
vi.mock("@/lib/customer/token-endpoint", () => ({
  refreshTokens: (rt: string) => refresh(rt),
}));

const { proxy, PATHNAME_HEADER } = await import("./proxy");

function request(path: string, cookies: Record<string, string> = {}) {
  const cookie = Object.entries(cookies)
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
  return new NextRequest(`https://www.yego.example${path}`, {
    headers: cookie ? { cookie } : {},
  });
}

/** What the proxy forwards to the render, as Next exposes it. */
function forwarded(response: Response, header: string): string | null {
  return response.headers.get(`x-middleware-request-${header}`);
}

const LATER = String(Date.now() + 30 * 60 * 1000);
const EARLIER = String(Date.now() - 1000);

beforeEach(() => {
  configured.mockReturnValue(true);
  refresh.mockReset();
});

describe("proxy", () => {
  it("sends a visitor with no session to sign in, keeping the path", async () => {
    const response = await proxy(request("/account/orders?after=x"));
    expect(response.status).toBe(307);
    const location = new URL(response.headers.get("location")!);
    expect(location.pathname).toBe("/account/login");
    expect(location.searchParams.get("returnTo")).toBe("/account/orders?after=x");
  });

  it("lets public account routes through untouched", async () => {
    const response = await proxy(request("/account/callback?code=1"));
    expect(response.headers.get("location")).toBeNull();
    expect(refresh).not.toHaveBeenCalled();
  });

  it("does nothing when accounts are not configured", async () => {
    configured.mockReturnValue(false);
    const response = await proxy(request("/account"));
    expect(response.headers.get("location")).toBeNull();
  });

  it("passes a usable session through without refreshing", async () => {
    const response = await proxy(
      request("/account/subscriptions", {
        yego_customer_at: "at",
        yego_customer_rt: "rt",
        yego_customer_exp: LATER,
      }),
    );
    expect(refresh).not.toHaveBeenCalled();
    expect(forwarded(response, PATHNAME_HEADER)).toBe("/account/subscriptions");
  });

  it("refreshes an expired access token before the page renders", async () => {
    refresh.mockResolvedValue({
      accessToken: "new_at",
      refreshToken: "new_rt",
      idToken: null,
      expiresAt: Date.now() + 3600_000,
    });

    const response = await proxy(
      request("/account", {
        yego_customer_at: "old_at",
        yego_customer_rt: "rt",
        yego_customer_exp: EARLIER,
      }),
    );

    expect(refresh).toHaveBeenCalledWith("rt");
    // The browser keeps the new tokens…
    const setCookie = response.headers.getSetCookie().join("\n");
    expect(setCookie).toMatch(/yego_customer_at=new_at/);
    expect(setCookie).toMatch(/yego_customer_rt=new_rt/);
    expect(setCookie).toMatch(/HttpOnly/i);
    expect(setCookie).toMatch(/Secure/i);
    // …and this render sees them.
    expect(forwarded(response, "cookie")).toMatch(/yego_customer_at=new_at/);
  });

  it("refreshes when only the refresh token is left", async () => {
    refresh.mockResolvedValue({
      accessToken: "new_at",
      refreshToken: "new_rt",
      idToken: null,
      expiresAt: Date.now() + 3600_000,
    });
    await proxy(request("/account", { yego_customer_rt: "rt" }));
    expect(refresh).toHaveBeenCalledOnce();
  });

  it("leaves cookies alone when the refresh fails, for the page to redirect", async () => {
    refresh.mockRejectedValue(new Error("invalid_grant"));
    const response = await proxy(
      request("/account", { yego_customer_rt: "rt", yego_customer_exp: EARLIER }),
    );
    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.getSetCookie()).toEqual([]);
    expect(forwarded(response, PATHNAME_HEADER)).toBe("/account");
  });
});
