import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { YegoLine } from "@/components/ui/yego-line";
import { HOME } from "@/content/home";
import { lowestPrice } from "@/lib/catalog/plans";
import type { SubscriptionShelves } from "@/lib/catalog/shelves";
import {
  SUBSCRIPTION_TYPE_ANCHORS,
  SUBSCRIPTION_TYPE_LABELS,
} from "@/lib/catalog/subscription-type";
import type { Reassurance } from "@/lib/content/reassurance";
import { formatMoneyCompact } from "@/lib/formatting/money";

export function SubscriptionBlock({
  shelves,
  cancellation,
}: {
  shelves: SubscriptionShelves;
  cancellation: Reassurance | null;
}) {
  const choices = ([
    { type: "regular", plans: shelves.regular },
    { type: "roasters-choice", plans: shelves.roastersChoice },
  ] as const).filter(({ plans }) => plans.length > 0);

  if (choices.length === 0) return null;

  return (
    <Section aria-labelledby="subscription-heading" space="sm">
      <h2 id="subscription-heading" className="text-h2">
        {HOME.subscription.heading}
      </h2>

      <div className="mt-stack-md grid gap-stack-lg md:grid-cols-2">
        {choices.map(({ type, plans }) => {
          const from = lowestPrice(plans);
          return (
            <div key={type} className="flex flex-col items-start border-t border-border pt-stack-md">
              <h3 className="text-h3">{SUBSCRIPTION_TYPE_LABELS[type]}</h3>
              <p className="mt-stack-sm text-body-m text-muted-foreground">
                {HOME.subscription.choices[type]}
              </p>
              {from ? (
                <p className="mt-stack-sm text-body-s font-bold">
                  From {formatMoneyCompact(from)} a delivery
                </p>
              ) : null}
              <div className="mt-auto pt-stack-md">
                <Link
                  href={`/subscriptions#${SUBSCRIPTION_TYPE_ANCHORS[type]}`}
                  className={buttonVariants({ variant: "secondary" })}
                >
                  {type === "regular" ? "Choose your coffee" : "See Roaster’s Choice"}
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <YegoLine reassurance={cancellation} className="mt-stack-lg" />
    </Section>
  );
}
