// @vitest-environment node
import { describe, expect, it } from "vitest";
import { idTokenClaims, idTokenNonce } from "./token-endpoint";

function jwt(claims: object): string {
  const part = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  return `${part({ alg: "none" })}.${part(claims)}.sig`;
}

describe("idTokenNonce", () => {
  it("reads the nonce claim", () => {
    expect(idTokenNonce(jwt({ nonce: "abc", sub: "1" }))).toBe("abc");
  });

  it("is null without a nonce or for a malformed token", () => {
    expect(idTokenNonce(jwt({ sub: "1" }))).toBeNull();
    expect(idTokenNonce("not-a-jwt")).toBeNull();
    expect(idTokenNonce("a.!!!.c")).toBeNull();
  });
});

describe("idTokenClaims", () => {
  it("returns the payload, e.g. the email the account shell shows", () => {
    expect(idTokenClaims(jwt({ email: "a@b.co" }))?.email).toBe("a@b.co");
  });

  it("is null for a token it cannot read", () => {
    expect(idTokenClaims("")).toBeNull();
    expect(idTokenClaims(`x.${Buffer.from("7").toString("base64url")}.y`)).toBeNull();
  });
});
