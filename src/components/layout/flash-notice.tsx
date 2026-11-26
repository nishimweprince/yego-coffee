"use client";

import { useEffect, useRef, useState } from "react";

/**
 * One-time notices that survive a redirect (today: "You're signed
 * out."). The logout route sets a short-lived `yego_flash` cookie,
 * because Shopify sends the customer back to the bare site root and a
 * query string cannot ride along. This reads it once, clears it, and
 * announces the message politely for a few seconds.
 */
const MESSAGES: Record<string, string> = {
  "signed-out": "You're signed out.",
};

const VISIBLE_MS = 4000;

function takeFlash(): string | null {
  const match = document.cookie.match(/(?:^|;\s*)yego_flash=([^;]*)/);
  if (!match) return null;
  document.cookie = "yego_flash=; path=/; max-age=0; samesite=lax";
  return MESSAGES[decodeURIComponent(match[1])] ?? null;
}

export function FlashNotice() {
  const [message, setMessage] = useState<string | null>(null);
  // Read once per mount. A ref survives StrictMode's second effect run,
  // which would otherwise find the cookie already cleared.
  const flash = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    if (flash.current === undefined) flash.current = takeFlash();
    const text = flash.current;
    if (!text) return;
    // Shown on the next tick, then hidden: state changes from timers,
    // not synchronously inside the effect.
    const show = window.setTimeout(() => setMessage(text), 0);
    const hide = window.setTimeout(() => setMessage(null), VISIBLE_MS);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-page-x"
    >
      {message ? (
        <p className="motion-drop-in rounded-pill bg-foreground px-5 py-3 text-body-s text-background">
          {message}
        </p>
      ) : null}
    </div>
  );
}
