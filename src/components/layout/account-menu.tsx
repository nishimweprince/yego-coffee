"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser } from "@fortawesome/free-solid-svg-icons/faUser";
import { SignOutButton } from "@/components/account/account-nav";
import { cn } from "@/lib/utils";

/**
 * The header's account control.
 *
 * Signed out, it is the person icon linking to sign in. Signed in, the
 * icon carries a small ink dot and opens a short menu: the three places
 * people go, and Sign out. The header itself stays static (§22); this
 * island asks `/api/account/session` whether a session exists, and asks
 * again on each navigation, so signing in or out shows straight away.
 *
 * Before the answer arrives it renders the signed-out link, which is
 * also the right fallback if the request fails: the link leads to sign
 * in, and an already signed-in customer passes straight through it.
 */
const LINKS = [
  { href: "/account", label: "Overview" },
  { href: "/account/orders", label: "Orders" },
  { href: "/account/subscriptions", label: "Subscriptions" },
];

/** A menu row. `bg-muted` is the hovered-row fill; `surface-elevated`
 *  is pure white and vanished against the near-white panel. */
const ROW =
  "flex min-h-11 items-center rounded-field px-stack-sm text-body-m hover:bg-muted focus-visible:bg-muted";

const ICON_BUTTON =
  "relative inline-flex min-h-11 min-w-11 items-center justify-center text-foreground transition-colors hover:text-accent";

export function AccountMenu() {
  const pathname = usePathname();
  const [signedIn, setSignedIn] = useState(false);
  // The path the menu was opened on: navigating anywhere closes it,
  // without an effect resetting state after the fact.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/account/session", { cache: "no-store", signal: controller.signal })
      .then((r) => (r.ok ? r.json() : { signedIn: false }))
      .then((data: { signedIn?: boolean }) => setSignedIn(data.signedIn === true))
      .catch(() => {});
    return () => controller.abort();
  }, [pathname]);

  const close = useCallback((restoreFocus: boolean) => {
    setOpenOn(null);
    if (restoreFocus) buttonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close(true);
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!panelRef.current?.contains(target) && !buttonRef.current?.contains(target)) {
        close(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open, close]);

  if (!signedIn) {
    return (
      <Link href="/account/login" className={ICON_BUTTON} aria-label="Sign in">
        <FontAwesomeIcon icon={faUser} className="h-4 w-4" />
      </Link>
    );
  }

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        className={ICON_BUTTON}
        aria-label="Your account"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpenOn(open ? null : pathname)}
      >
        <FontAwesomeIcon icon={faUser} className="h-4 w-4" />
        <span
          aria-hidden
          className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-background bg-foreground"
        />
      </button>

      {open ? (
        // `data-surface="mist"`: over the hero the floating chrome turns
        // every token paper-on-transparent; the panel carries its own
        // surface so it stays a solid paper card with ink type.
        <div
          ref={panelRef}
          id={panelId}
          data-surface="mist"
          className="motion-drop-in absolute right-0 top-full z-50 mt-2 w-56 rounded-tile border border-border bg-background p-stack-sm text-foreground"
        >
          <p className="px-stack-sm pb-stack-xs text-body-s text-muted-foreground">
            Signed in
          </p>
          <ul>
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => close(false)}
                  className={ROW}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-stack-xs border-t border-border pt-stack-xs">
            <SignOutButton sweep={false} className={cn(ROW, "w-full text-left font-normal")} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
