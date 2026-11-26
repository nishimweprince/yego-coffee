import Link from "next/link";
import { AccountNotConfigured } from "@/components/account/not-configured";
import { formatMoney } from "@/lib/formatting/money";
import { getCustomerOverview } from "@/lib/customer/account";
import { listSubscriptions } from "@/lib/customer/subscriptions";
import { formatLongDate, subscriptionDisplay } from "@/lib/customer/format";
import { hasCustomerAccountCredentials } from "@/lib/customer/env";
import { requireCustomerSession } from "@/lib/customer/guard";

/**
 * Account overview (plan.md §11.2, §111).
 *
 * §11.2's dashboard leads with the next delivery: the soonest
 * delivery, still ahead and not skipped, across the customer's active
 * subscriptions — Shopify's date, never an estimate of ours.
 */
export default async function AccountPage() {
  if (!hasCustomerAccountCredentials()) return <AccountNotConfigured />;
  await requireCustomerSession("/account");

  const [overview, contracts] = await Promise.all([
    getCustomerOverview(),
    listSubscriptions(),
  ]);
  if (!overview) return <AccountNotConfigured />;

  const { profile, recentOrders } = overview;
  const [latest] = recentOrders;

  const next = (contracts ?? [])
    .filter((c) => c.status === "ACTIVE")
    .flatMap((c) =>
      c.upcoming
        .filter((cycle) => !cycle.skipped)
        .slice(0, 1)
        .map((cycle) => ({ contract: c, date: cycle.date })),
    )
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const nextDate = next ? formatLongDate(next.date) : null;
  const hasSubscriptions = (contracts ?? []).length > 0;

  return (
    <div>
      <h1 className="text-display-l">Welcome back, {profile.displayName}.</h1>

      <div className="mt-section-md grid gap-section-sm sm:grid-cols-2 lg:grid-cols-3">
        <section>
          <p className="label text-muted-foreground">Next delivery</p>
          {next && nextDate ? (
            <div className="mt-stack-lg">
              <p className="text-h4">{nextDate}</p>
              <p className="mt-stack-xs text-body-m text-muted-foreground">
                {next.contract.lines.map((l) => subscriptionDisplay(l).name).join(", ")}
                {next.contract.cadence ? ` · ${next.contract.cadence}` : ""}
              </p>
              <Link
                href={`/account/subscriptions/${encodeURIComponent(next.contract.id)}`}
                className="mt-stack-md inline-block label text-accent underline-offset-4 hover:underline"
              >
                Skip, pause or change
              </Link>
            </div>
          ) : (
            <p className="mt-stack-lg text-body-m text-muted-foreground">
              {hasSubscriptions
                ? "Nothing scheduled right now."
                : "No subscription yet."}{" "}
              <Link
                href={hasSubscriptions ? "/account/subscriptions" : "/subscriptions"}
                className="text-accent underline-offset-4 hover:underline"
              >
                {hasSubscriptions ? "Your subscriptions" : "See the subscriptions"}
              </Link>
            </p>
          )}
        </section>

        <section>
          <p className="label text-muted-foreground">Recent order</p>
          {latest ? (
            <div className="mt-stack-lg">
              <p className="text-h4">{latest.name}</p>
              <p className="mt-stack-xs text-body-m text-muted-foreground">
                {formatLongDate(latest.processedAt) ?? ""} ·{" "}
                {formatMoney(latest.total)}
              </p>
              <Link
                href={`/account/orders/${encodeURIComponent(latest.id)}`}
                className="mt-stack-md inline-block label text-accent underline-offset-4 hover:underline"
              >
                View order
              </Link>
            </div>
          ) : (
            <p className="mt-stack-lg text-body-m text-muted-foreground">
              No orders yet.{" "}
              <Link href="/shop" className="text-accent underline-offset-4 hover:underline">
                See the coffee
              </Link>
            </p>
          )}
        </section>

        <section>
          <p className="label text-muted-foreground">Your details</p>
          <div className="mt-stack-lg space-y-stack-xs text-body-m">
            {profile.email ? <p>{profile.email}</p> : null}
            {profile.phone ? (
              <p className="text-muted-foreground">{profile.phone}</p>
            ) : null}
          </div>
          <address className="mt-stack-md text-body-m not-italic text-muted-foreground">
            {profile.defaultAddress ? (
              profile.defaultAddress.map((line) => <span key={line} className="block">{line}</span>)
            ) : (
              "No saved address yet."
            )}
          </address>
          <Link
            href="/account/profile"
            className="mt-stack-md inline-block label text-accent underline-offset-4 hover:underline"
          >
            Edit profile
          </Link>
          <Link
            href="/account/addresses"
            className="ml-stack-md mt-stack-md inline-block label text-accent underline-offset-4 hover:underline"
          >
            Addresses
          </Link>
        </section>
      </div>
    </div>
  );
}
