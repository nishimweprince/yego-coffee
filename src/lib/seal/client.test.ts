// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { isSealNotFound, sealRequest, SealRequestError } from "./client";

const fetchMock = vi.fn();

const reply = (status: number, body: unknown) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));

beforeEach(() => {
  vi.stubEnv("SEAL_API_TOKEN", "seal_token");
  vi.stubEnv("SEAL_API_BASE", "https://seal.test/shopify/merchant/api");
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
  vi.useRealTimers();
});

describe("sealRequest", () => {
  it("sends the token, never caches, and asks for the trailing-slash path", async () => {
    fetchMock.mockReturnValueOnce(reply(200, { success: true, payload: { ok: 1 } }));

    await expect(
      sealRequest({ method: "GET", path: "subscription", query: { id: 42 } }),
    ).resolves.toEqual({ ok: 1 });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://seal.test/shopify/merchant/api/subscription/?id=42");
    expect((init.headers as Record<string, string>)["X-Seal-Token"]).toBe("seal_token");
    expect(init.cache).toBe("no-store");
    expect(init.redirect).toBe("follow");
  });

  it("sends a JSON body on PUT", async () => {
    fetchMock.mockReturnValueOnce(reply(200, { success: true, payload: {} }));
    await sealRequest({ method: "PUT", path: "subscription", body: { id: 1, action: "pause" } });
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.method).toBe("PUT");
    expect(JSON.parse(String(init.body))).toEqual({ id: 1, action: "pause" });
  });

  it("treats success:false as an error even on HTTP 200", async () => {
    fetchMock.mockReturnValueOnce(reply(200, { success: false, payload: [], error: "Nope" }));
    await expect(sealRequest({ method: "GET", path: "subscriptions" })).rejects.toThrow(/Nope/);
  });

  it("reports a 404 as not found, and a bad token as an error", async () => {
    fetchMock.mockReturnValueOnce(
      reply(404, { success: false, payload: [], error: "Subscription was not found." }),
    );
    const notFound = await sealRequest({ method: "GET", path: "subscription" }).catch((e) => e);
    expect(isSealNotFound(notFound)).toBe(true);

    fetchMock.mockReturnValueOnce(reply(403, {}));
    const forbidden = await sealRequest({ method: "GET", path: "subscriptions" }).catch((e) => e);
    expect(forbidden).toBeInstanceOf(SealRequestError);
    expect(isSealNotFound(forbidden)).toBe(false);
  });

  it("retries once after Seal's 503 for too many requests", async () => {
    fetchMock
      .mockReturnValueOnce(reply(503, { success: false, payload: [], error: "Too many" }))
      .mockReturnValueOnce(reply(200, { success: true, payload: "ok" }));
    await expect(sealRequest({ method: "GET", path: "subscriptions" })).resolves.toBe("ok");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("refuses to run without a token", async () => {
    vi.stubEnv("SEAL_API_TOKEN", "");
    await expect(sealRequest({ method: "GET", path: "subscriptions" })).rejects.toThrow(
      /SEAL_API_TOKEN/,
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
