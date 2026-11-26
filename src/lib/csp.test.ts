// @vitest-environment node
import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";

/**
 * The regression this guards: Sign out POSTs to /account/logout, which
 * 303s to Shopify's logout at shopify.com. `form-action` governs
 * redirects after a form submit, so without shopify.com the browser
 * blocked the redirect and Sign out did nothing at all.
 */
describe("Content-Security-Policy form-action", () => {
  it("allows the redirect to Shopify's customer-account logout", async () => {
    const rules = (await nextConfig.headers?.()) ?? [];
    const csp = rules
      .flatMap((rule) => rule.headers)
      .find((h) => h.key.toLowerCase() === "content-security-policy")?.value;
    const formAction = csp?.split(";").map((d) => d.trim()).find((d) => d.startsWith("form-action"));
    expect(formAction?.split(/\s+/)).toContain("https://shopify.com");
  });
});
