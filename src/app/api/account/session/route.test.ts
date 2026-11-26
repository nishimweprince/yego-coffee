// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const configured = vi.fn(() => true);
const tokens = vi.fn();
vi.mock("@/lib/customer/env", () => ({
  hasCustomerAccountCredentials: () => configured(),
}));
vi.mock("@/lib/customer/session", () => ({
  readTokens: () => tokens(),
}));

const { GET } = await import("./route");

beforeEach(() => {
  configured.mockReturnValue(true);
  tokens.mockReset();
});

describe("GET /api/account/session", () => {
  it("says signed in when a session exists, and is never cached", async () => {
    tokens.mockResolvedValue({ refreshToken: "rt" });
    const response = await GET();
    expect(await response.json()).toEqual({ signedIn: true });
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });

  it("says signed out with no session, or with accounts unconfigured", async () => {
    tokens.mockResolvedValue(null);
    expect(await (await GET()).json()).toEqual({ signedIn: false });

    configured.mockReturnValue(false);
    tokens.mockResolvedValue({ refreshToken: "rt" });
    expect(await (await GET()).json()).toEqual({ signedIn: false });
  });

  it("returns presence only — no token or identity", async () => {
    tokens.mockResolvedValue({ refreshToken: "secret-rt", accessToken: "secret-at" });
    expect(JSON.stringify(await (await GET()).json())).not.toMatch(/secret/);
  });
});
