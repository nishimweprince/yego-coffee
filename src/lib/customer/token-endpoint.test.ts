// @vitest-environment node
import { describe, expect, it } from "vitest";
import { idTokenNonce } from "./token-endpoint";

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
