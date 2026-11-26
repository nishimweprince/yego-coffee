"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SESSION_ENDED } from "@/lib/customer/action-result";

/**
 * The text an account form shows after a failed action.
 *
 * Most failures are a sentence to read. One is not: when the session
 * has ended, "please sign in again" with nowhere to click is a dead
 * end, so that case becomes a link that signs in and comes back here.
 */
export function ActionMessage({ message }: { message: string | null | undefined }) {
  const pathname = usePathname();
  if (!message) return null;
  if (message !== SESSION_ENDED) return <>{message}</>;

  return (
    <>
      {SESSION_ENDED}{" "}
      <Link
        href={`/account/login?returnTo=${encodeURIComponent(pathname)}`}
        className="font-medium text-foreground underline underline-offset-4"
      >
        Sign in again
      </Link>
    </>
  );
}
