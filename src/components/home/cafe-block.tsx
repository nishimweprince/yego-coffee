import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { CAFE } from "@/content/cafe";
import { HOME } from "@/content/home";

export function CafeBlock() {
  return (
    <Section aria-labelledby="cafe-heading" space="sm">
      <div className="flex flex-wrap items-center justify-between gap-stack-lg border-y border-border py-stack-lg">
        <div>
          <h2 id="cafe-heading" className="text-h2">
            {HOME.cafe.heading}
          </h2>
          <address className="mt-stack-sm text-body-l text-muted-foreground not-italic">
            {CAFE.addressLine}, {CAFE.locality}, {CAFE.region} {CAFE.postalCode}
          </address>
        </div>

        <div className="flex flex-wrap items-center gap-x-stack-lg gap-y-stack-sm">
          <a
            href={CAFE.directionsUrl}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants()}
          >
            Get directions
          </a>
          <Link
            href="/cafe"
            className="inline-flex min-h-12 items-center text-body-m font-bold text-accent underline underline-offset-4 hover:text-foreground"
          >
            Café details
          </Link>
        </div>
      </div>
    </Section>
  );
}
