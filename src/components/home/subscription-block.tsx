import Link from "next/link";
import { SubscriptionChooser } from "@/components/commerce/subscription-chooser";
import { Section } from "@/components/ui/section";
import { YegoLine } from "@/components/ui/yego-line";
import { HOME } from "@/content/home";
import type { Reassurance } from "@/lib/content/reassurance";
import type { SubscriptionShelves } from "@/lib/catalog/shelves";

export function SubscriptionBlock({
  shelves,
  cancellation,
}: {
  shelves: SubscriptionShelves;
  cancellation: Reassurance | null;
}) {
  if (shelves.regular.length + shelves.roastersChoice.length === 0) {
    return null;
  }

  return (
    <Section aria-labelledby="subscription-heading" space="sm">
      <div className="flex flex-wrap items-end justify-between gap-x-stack-lg gap-y-stack-sm">
        <div>
          <h2 id="subscription-heading" className="text-h2">
            {HOME.subscription.heading}
          </h2>
          <p className="mt-stack-sm max-w-[52ch] text-lede text-muted-foreground">
            {HOME.subscription.lede}
          </p>
        </div>
        <Link
          href={HOME.subscription.cta.href}
          className="inline-flex min-h-12 items-center text-body-m font-bold text-accent underline underline-offset-4 hover:text-foreground"
        >
          {HOME.subscription.cta.label}
        </Link>
      </div>

      <SubscriptionChooser
        hrefBase="/subscriptions"
        className="mt-stack-md"
        options={[
          {
            type: "regular",
            text: shelves.typeText.regular,
            plans: shelves.regular,
          },
          {
            type: "roasters-choice",
            text: shelves.typeText["roasters-choice"],
            plans: shelves.roastersChoice,
          },
        ]}
      />

      <YegoLine reassurance={cancellation} className="mt-stack-lg" />
    </Section>
  );
}
