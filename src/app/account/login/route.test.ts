// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/customer/env", () => ({
  hasCustomerAccountCredentials: () => false,
}));

const { GET } = await import("./route");

describe("GET /account/login without customer accounts", () => {
  it("sends a person to /account, which explains, instead of raw JSON", async () => {
    const response = await GET(new NextRequest("https://www.yego.example/account/login"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://www.yego.example/account");
    expect(response.headers.get("content-type") ?? "").not.toMatch(/json/);
  });
});
