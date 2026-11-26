import { NextResponse } from "next/server";
import { hasCustomerAccountCredentials } from "@/lib/customer/env";
import { readTokens } from "@/lib/customer/session";

/**
 * Whether a customer session exists, for the header's account menu.
 *
 * The header is static (§22) and cannot read the httpOnly session
 * cookies, so — like the cart count next door — a client island reads
 * through here. It answers presence only: no token, name or email
 * leaves the server, and nothing is cached.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const signedIn = hasCustomerAccountCredentials() && (await readTokens()) !== null;
  return NextResponse.json(
    { signedIn },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
