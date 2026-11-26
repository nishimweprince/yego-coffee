"use client";

import { useEffect } from "react";
import { buttonVariants } from "@/components/ui/button";

/**
 * The account area's error boundary (plan.md §37, §11).
 *
 * Renders inside the account layout, so the account navigation stays
 * on screen. The root boundary talks about "our catalogue", which is
 * the wrong reassurance here: what failed is a read of the customer's
 * own orders or subscriptions. Nothing has changed on their account —
 * every change reports its own result — so it says so.
 *
 * The underlying error is logged, never shown (§39).
 */
export default function AccountError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="max-w-prose">
      <h1 className="text-h1">We couldn&apos;t load your account.</h1>
      <p className="mt-stack-md text-body-l text-muted-foreground">
        This is on our side, and nothing on your account has changed.
        Trying again usually works.
      </p>
      {error.digest ? (
        <p className="mt-stack-md text-body-s text-muted-foreground">
          Reference: <code>{error.digest}</code>
        </p>
      ) : null}
      <div className="mt-section-sm flex flex-wrap items-center gap-stack-md">
        <button
          type="button"
          onClick={reset}
          className={buttonVariants({ size: "md" })}
        >
          Try again
        </button>
        <a
          href="mailto:francois@yegocoffee.com?subject=Trouble%20with%20my%20account"
          className="text-accent underline-offset-4 hover:underline"
        >
          Email the roasters
        </a>
      </div>
    </div>
  );
}
