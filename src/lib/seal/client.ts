import "server-only";

import { getSealEnv } from "@/lib/env";
import type { ApiSealEnvelope } from "./types.api";

/**
 * The single transport to Seal Subscriptions' merchant API (plan.md
 * §112). Everything that talks to Seal goes through here.
 *
 * - `no-store`: every answer is one customer's subscription. The cart
 *   bug (§110) showed what a shared cache does to per-customer data.
 * - Paths end in "/": Seal 301s without it, and redirects are followed
 *   anyway as a second line of defence.
 * - Seal allows 10 requests in flight per key and answers 503 beyond
 *   that, so a 503 is retried once after a short wait.
 * - Seal wraps every answer as `{ success, payload, error? }`. A
 *   `success: false` is an error even on HTTP 200.
 */

export class SealRequestError extends Error {
  constructor(
    readonly operation: string,
    readonly status: number,
    message: string,
  ) {
    super(`Seal ${operation} failed (${status}): ${message}`);
    this.name = "SealRequestError";
  }
}

export type SealRequest = {
  method: "GET" | "PUT";
  path: string;
  query?: Record<string, string | number | boolean | undefined>;
  body?: Record<string, unknown>;
};

const RETRY_AFTER_MS = 400;

function urlFor(base: string, path: string, query: SealRequest["query"]): string {
  const clean = path.replace(/^\/+|\/+$/g, "");
  const url = new URL(`${base.replace(/\/+$/, "")}/${clean}/`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }
  return url.toString();
}

export async function sealRequest<T>({ method, path, query, body }: SealRequest): Promise<T> {
  const env = getSealEnv();
  const url = urlFor(env.SEAL_API_BASE, path, query);
  const operation = `${method} /${path.replace(/^\/+|\/+$/g, "")}`;

  const send = () =>
    fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        "X-Seal-Token": env.SEAL_API_TOKEN,
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      redirect: "follow",
      cache: "no-store",
    });

  let response = await send();
  if (response.status === 503) {
    await new Promise((resolve) => setTimeout(resolve, RETRY_AFTER_MS));
    response = await send();
  }

  const envelope = (await response.json().catch(() => null)) as ApiSealEnvelope<T> | null;

  if (!response.ok || !envelope || envelope.success !== true) {
    // Seal's error text names the problem, not the customer; still kept
    // short, and never shown to the customer (§39).
    throw new SealRequestError(
      operation,
      response.status,
      (envelope?.error ?? response.statusText ?? "Unexpected response").slice(0, 300),
    );
  }

  return envelope.payload;
}

/** True when Seal answered "not found" — a missing record, not an outage. */
export function isSealNotFound(error: unknown): boolean {
  return error instanceof SealRequestError && error.status === 404;
}
