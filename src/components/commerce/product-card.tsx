import Link from "next/link";
import { PriceRange } from "./product-price";
import { ProductMedia } from "./product-media";
import { roastNote } from "@/lib/catalog/facets";
import { cn } from "@/lib/utils";
import type { ProductCardModel } from "@/lib/shopify/types";

/** A shelf tile links to the product, where shoppers choose options. */
export function ProductCard({
  product,
  priority = false,
  className,
}: {
  product: ProductCardModel;
  priority?: boolean;
  className?: string;
}) {
  const note = roastNote(product);
  const href = `/products/${product.handle}`;

  return (
    <article className={cn("group", className)}>
      {/* Duplicates the title link's destination, so it is skipped by
          assistive technology rather than announced twice. */}
      <Link href={href} className="block" tabIndex={-1} aria-hidden>
        <ProductMedia
          image={product.featuredImage}
          title={product.title}
          priority={priority}
          sizes="(min-width: 1024px) 25vw, 50vw"
          className="aspect-[3/4] rounded-tile bg-surface-elevated"
        />
      </Link>

      <div className="mt-4">
        <h3 className="text-h4 font-semibold transition-colors duration-150 group-hover:text-accent">
          <Link href={href}>{product.title}</Link>
        </h3>

        {note || !product.availableForSale ? (
          <p className="mt-1 text-body-s text-muted-foreground">
            {[note, product.availableForSale ? null : "Sold out"]
              .filter(Boolean)
              .join(", ")}
          </p>
        ) : null}

        <PriceRange
          min={product.minPrice}
          max={product.maxPrice}
          className="mt-2 text-price-s font-bold text-foreground"
        />
      </div>
    </article>
  );
}
