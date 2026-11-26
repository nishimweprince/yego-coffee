import { z } from "zod";

/**
 * Environment contract (plan.md §30).
 *
 * Split deliberately into two schemas:
 *
 *   core    — required for the app to boot at all. Parsed at module
 *             load, so a misconfigured deploy dies immediately rather
 *             than serving a half-broken storefront.
 *
 *   shopify — required only when we actually talk to Shopify. Parsed
 *             lazily on first use so brand pages, the design system,
 *             and the test suite all run without credentials.
 *
 *   analytics — entirely optional. A missing GA4 or PostHog key must
 *             never stop the site booting: measurement is not the
 *             product, and a storefront that refuses to serve coffee
 *             because an analytics key is absent has its priorities
 *             backwards. A malformed key is still reported.
 *
 * The split is what lets Phase 1 finish before Storefront API keys
 * exist, without weakening the fail-fast guarantee where it counts.
 */

/**
 * Hosting dashboards (Vercel among them) have no way to express "not
 * set" for a variable that exists in the project: an unfilled field is
 * exported as the empty string, and `.env.example` declares several of
 * ours that way too. Zod's `.optional()` and `.default()` only fire on
 * `undefined`, so an empty string reaches the validator and is reported
 * as a malformed value — which is how a deploy with *no* analytics
 * configured came to fail the build.
 *
 * Blank means absent. A value that is present and wrong still is.
 */
function blankToUndefined(value: unknown): unknown {
  return typeof value === "string" && value.trim() === "" ? undefined : value;
}

const optionalString = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess(blankToUndefined, schema.optional());

const coreSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  NEXT_PUBLIC_SITE_URL: z.preprocess(
    blankToUndefined,
    z.string().url().default("http://localhost:3000"),
  ),
});

const shopifySchema = z.object({
  NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN: z
    .string()
    .min(1)
    .refine((v) => v.endsWith(".myshopify.com"), {
      message:
        "must be the *.myshopify.com admin domain, not the public storefront domain",
    }),
  NEXT_PUBLIC_SHOPIFY_STOREFRONT_API_VERSION: z
    .string()
    .regex(/^\d{4}-\d{2}$/, { message: "must look like 2026-07" }),
  SHOPIFY_STOREFRONT_ACCESS_TOKEN: z.string().min(1),
});

/**
 * Analytics is opt-in by absence: every field is optional, and the
 * providers simply do not load when their key is missing (§31).
 */
const analyticsSchema = z.object({
  NEXT_PUBLIC_GA_MEASUREMENT_ID: optionalString(
    z.string().regex(/^G-[A-Z0-9]+$/, { message: "must look like G-XXXXXXX" }),
  ),
  NEXT_PUBLIC_POSTHOG_KEY: optionalString(z.string().min(1)),
  NEXT_PUBLIC_POSTHOG_HOST: optionalString(z.string().url()),
});

export type CoreEnv = z.infer<typeof coreSchema>;
export type AnalyticsEnv = z.infer<typeof analyticsSchema>;
export type ShopifyEnv = z.infer<typeof shopifySchema>;

function format(issues: z.ZodIssue[]): string {
  return issues
    .map((i) => `  ${i.path.join(".") || "(root)"}: ${i.message}`)
    .join("\n");
}

/**
 * The localhost default exists so development and preview deploys boot
 * without ceremony. In a production Vercel deploy it is a silent
 * misconfiguration: every canonical URL, Open Graph URL and JSON-LD
 * `url` on the live site pointed at http://localhost:3000 for exactly
 * this reason (review of 2026-10-23). Production must name its domain.
 */
export function parseCore(source: NodeJS.ProcessEnv = process.env): CoreEnv {
  const result = coreSchema.safeParse(source);
  if (!result.success) {
    throw new Error(
      `Invalid environment configuration:\n${format(result.error.issues)}`,
    );
  }

  const site = new URL(result.data.NEXT_PUBLIC_SITE_URL);
  if (
    source.VERCEL_ENV === "production" &&
    (site.hostname === "localhost" || site.hostname === "127.0.0.1")
  ) {
    throw new Error(
      "Invalid environment configuration:\n" +
        "  NEXT_PUBLIC_SITE_URL: must be the production domain " +
        "(https://yegocoffee.com) in a production deploy, not localhost",
    );
  }

  return result.data;
}

export const env: CoreEnv = parseCore();

let shopifyEnv: ShopifyEnv | null = null;

/**
 * Throws with an actionable message when Storefront credentials are
 * absent. Never silently falls back to a mock — a green build against
 * stubbed data would defeat the purpose of the Phase 1 exit criteria.
 */
export function getShopifyEnv(): ShopifyEnv {
  if (shopifyEnv) return shopifyEnv;

  const result = shopifySchema.safeParse(process.env);
  if (!result.success) {
    throw new Error(
      [
        "Shopify Storefront credentials are missing or invalid:",
        format(result.error.issues),
        "",
        "Set them in .env.local (see .env.example). The token comes from a",
        "Shopify custom app with unauthenticated_read_product_listings.",
      ].join("\n"),
    );
  }

  shopifyEnv = result.data;
  return shopifyEnv;
}

/** True when Shopify is configured. For rendering decisions only. */
export function hasShopifyCredentials(): boolean {
  return shopifySchema.safeParse(process.env).success;
}

/** Test seam. */
export function resetShopifyEnvCache(): void {
  shopifyEnv = null;
}

/**
 * Analytics configuration, or an empty object.
 *
 * Never throws on absence — only on a value that is present and
 * malformed, which is a typo worth surfacing rather than a
 * configuration choice.
 */
export function getAnalyticsEnv(): AnalyticsEnv {
  const result = analyticsSchema.safeParse({
    NEXT_PUBLIC_GA_MEASUREMENT_ID: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID,
    NEXT_PUBLIC_POSTHOG_KEY: process.env.NEXT_PUBLIC_POSTHOG_KEY,
    NEXT_PUBLIC_POSTHOG_HOST: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  });

  if (!result.success) {
    throw new Error(
      `Invalid analytics configuration:\n${format(result.error.issues)}`,
    );
  }
  return result.data;
}

/**
 * The newsletter's Shopify Admin credentials — optional, like analytics.
 *
 * Signups are written to Shopify as customers subscribed to email
 * marketing (Admin API `customerCreate`), and the owners send with
 * Shopify Messaging. Without these the footer form is not rendered at
 * all: a form that posts nowhere is worse than its absence.
 *
 * The Headless channel's tokens are Storefront-only and cannot do
 * this. The credentials belong to a Dev Dashboard app installed on
 * the store with `read_customers` and `write_customers`; the server
 * trades them for a short-lived Admin token (`src/lib/shopify/admin-token.ts`).
 *
 * Server-only. Never prefix either with NEXT_PUBLIC_.
 */
const newsletterSchema = z.object({
  SHOPIFY_ADMIN_CLIENT_ID: z.string().min(1),
  SHOPIFY_ADMIN_CLIENT_SECRET: z.string().min(1),
});

export type NewsletterEnv = ShopifyEnv & z.infer<typeof newsletterSchema>;

function readNewsletter() {
  return newsletterSchema.safeParse({
    SHOPIFY_ADMIN_CLIENT_ID: blankToUndefined(process.env.SHOPIFY_ADMIN_CLIENT_ID),
    SHOPIFY_ADMIN_CLIENT_SECRET: blankToUndefined(
      process.env.SHOPIFY_ADMIN_CLIENT_SECRET,
    ),
  });
}

/** Throws when the newsletter is not configured. */
export function getNewsletterEnv(): NewsletterEnv {
  const result = readNewsletter();
  if (!result.success) {
    throw new Error(
      [
        "The newsletter is not configured: SHOPIFY_ADMIN_CLIENT_ID and",
        "SHOPIFY_ADMIN_CLIENT_SECRET are required. Copy them from the Dev",
        "Dashboard app (Settings), installed with read_customers and write_customers.",
      ].join("\n"),
    );
  }
  return { ...getShopifyEnv(), ...result.data };
}

/** True when the newsletter can post somewhere. For rendering decisions only. */
export function hasNewsletter(): boolean {
  return hasShopifyCredentials() && readNewsletter().success;
}

/**
 * Seal Subscriptions' merchant API — optional.
 *
 * Seal runs Yego's subscriptions and is the source of truth for what a
 * customer sees and changes in /account (plan.md §112). Without the
 * token the account pages fall back to Shopify's read-only view and
 * send changes to Seal's own portal; they never write to Shopify's
 * contracts directly, which is how Seal and the site drifted apart.
 *
 * `SEAL_API_BASE` exists for tests and a local mock; production leaves
 * it unset. Server-only.
 */
const SEAL_DEFAULT_BASE = "https://app.sealsubscriptions.com/shopify/merchant/api";

const sealSchema = z.object({
  SEAL_API_TOKEN: z.string().min(1),
  SEAL_API_BASE: z.string().url().default(SEAL_DEFAULT_BASE),
});

export type SealEnv = z.infer<typeof sealSchema>;

function readSeal() {
  return sealSchema.safeParse({
    SEAL_API_TOKEN: blankToUndefined(process.env.SEAL_API_TOKEN),
    SEAL_API_BASE: blankToUndefined(process.env.SEAL_API_BASE),
  });
}

/** Throws when Seal is not configured. */
export function getSealEnv(): SealEnv {
  const result = readSeal();
  if (!result.success) {
    throw new Error(
      "Seal is not configured: SEAL_API_TOKEN is missing. Seal Subscriptions → Settings → General Settings → API.",
    );
  }
  return result.data;
}

/** True when subscription reads and changes can go through Seal. */
export function hasSeal(): boolean {
  return readSeal().success;
}
