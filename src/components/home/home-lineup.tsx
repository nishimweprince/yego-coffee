import Link from "next/link";
import { ProductGrid } from "@/components/commerce/product-grid";
import { Section } from "@/components/ui/section";
import { YegoLine } from "@/components/ui/yego-line";
import { HOME } from "@/content/home";
import type { Reassurance } from "@/lib/content/reassurance";
import type { ProductCardModel } from "@/lib/shopify/types";

export function HomeLineup({
  products,
  shipping,
}: {
  products: ProductCardModel[];
  shipping: Reassurance | null;
}) {
  if (products.length === 0) return null;

  return (
    <Section aria-labelledby="home-lineup-heading" space="sm">
      <div className="flex flex-wrap items-end justify-between gap-x-stack-lg gap-y-stack-sm">
        <div>
          <h2 id="home-lineup-heading" className="text-h2">
            {HOME.lineup.heading}
          </h2>
          <p className="mt-stack-sm max-w-[48ch] text-lede text-muted-foreground">
            {HOME.lineup.lede}
          </p>
        </div>
        <Link
          href={HOME.lineup.cta.href}
          className="inline-flex min-h-12 items-center text-body-m font-bold text-accent underline underline-offset-4 hover:text-foreground"
        >
          {HOME.lineup.cta.label}
        </Link>
      </div>

      <ProductGrid products={products} priorityCount={0} className="mt-stack-md" />

      <YegoLine reassurance={shipping} className="mt-stack-lg" />
    </Section>
  );
}
