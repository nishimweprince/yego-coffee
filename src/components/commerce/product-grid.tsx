import { ProductCard } from "./product-card";
import { cn } from "@/lib/utils";
import type { ProductCardModel } from "@/lib/shopify/types";

export function ProductGrid({
  products,
  priorityCount = 3,
  className,
}: {
  products: ProductCardModel[];
  priorityCount?: number;
  className?: string;
}) {
  if (products.length === 0) return null;

  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-8 lg:grid-cols-4",
        className,
      )}
    >
      {products.map((product, i) => (
        <ProductCard
          key={product.id}
          product={product}
          priority={i < priorityCount}
        />
      ))}
    </div>
  );
}
