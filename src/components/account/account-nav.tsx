"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/**
 * Account navigation (plan.md §11, §64).
 *
 * A tab bar rather than a sidebar: §64 is explicit that desktop-
 * dashboard conventions do not belong on a phone. The current tab
 * carries a 2px ink rule on the bar's own border and a heavier weight,
 * so it reads at a glance; a colour change alone did not (owner
 * feedback, 2026-11-26). Tabs are 48px tall, the size of every other
 * control a thumb aims at (§42).
 *
 * On a phone the row scrolls sideways; the current tab is scrolled
 * into view, so /account/profile does not open with its tab off-screen.
 * `data-lenis-prevent` lets the row scroll natively under Lenis.
 */
const LINKS = [
  { href: "/account", label: "Overview" },
  { href: "/account/orders", label: "Orders" },
  { href: "/account/subscriptions", label: "Subscriptions" },
  { href: "/account/addresses", label: "Addresses" },
  { href: "/account/profile", label: "Profile" },
];

function isActive(href: string, pathname: string): boolean {
  return href === "/account"
    ? pathname === "/account"
    : pathname === href || pathname.startsWith(`${href}/`);
}

export function AccountNav() {
  const pathname = usePathname();
  const activeRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [pathname]);

  return (
    <nav aria-label="Account" className="border-b border-border">
      <ul
        data-lenis-prevent
        className="-mb-px flex gap-6 overflow-x-auto [scrollbar-width:none] sm:gap-8"
      >
        {LINKS.map((link) => {
          const active = isActive(link.href, pathname);
          return (
            <li key={link.href} className="shrink-0">
              <Link
                ref={active ? activeRef : undefined}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-12 items-center whitespace-nowrap border-b-2 text-body-m transition-colors",
                  active
                    ? "border-foreground font-semibold text-foreground"
                    : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * Sign out is a form, not a link: a GET logout can be fired by any
 * image tag on any page (§39).
 */
export function SignOutButton({
  className,
  sweep = true,
}: {
  className?: string;
  /** The underline sweep; off for a full-width menu row, which has a fill. */
  sweep?: boolean;
}) {
  return (
    <form action="/account/logout" method="post">
      <button
        type="submit"
        className={cn(
          sweep && "link-sweep",
          "whitespace-nowrap text-body-s font-medium text-foreground",
          className,
        )}
      >
        Sign out
      </button>
    </form>
  );
}
