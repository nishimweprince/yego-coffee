import { describe, expect, it } from "vitest";
import { accessTokenUsable, sessionCookieWrites } from "./session-cookies";

describe("sessionCookieWrites", () => {
  const now = 1_000_000;
  const tokens = {
    accessToken: "at",
    refreshToken: "rt",
    idToken: "it",
    expiresAt: now + 3_600_000,
  };

  it("expires the access token cookie with the token itself", () => {
    const at = sessionCookieWrites(tokens, true, now).find(
      (w) => w.name === "yego_customer_at",
    );
    expect(at?.options.maxAge).toBe(3600);
  });

  it("marks every cookie httpOnly, lax, and Secure only over https", () => {
    for (const secure of [true, false]) {
      for (const { options } of sessionCookieWrites(tokens, secure, now)) {
        expect(options).toMatchObject({ httpOnly: true, sameSite: "lax", secure });
      }
    }
  });

  it("keeps the existing id token when a refresh returns none", () => {
    const names = sessionCookieWrites({ ...tokens, idToken: null }, true, now).map(
      (w) => w.name,
    );
    expect(names).not.toContain("yego_customer_it");
  });
});

describe("accessTokenUsable", () => {
  it("needs a token that has not expired", () => {
    expect(accessTokenUsable("at", 2, 1)).toBe(true);
    expect(accessTokenUsable("at", 1, 1)).toBe(false);
    expect(accessTokenUsable("", 2, 1)).toBe(false);
    expect(accessTokenUsable(undefined, 2, 1)).toBe(false);
  });
});
