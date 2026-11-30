import { CafeBlock } from "@/components/home/cafe-block";
import { Hero } from "@/components/home/hero";
import { HomeAbout } from "@/components/home/home-about";
import { HomeLineup } from "@/components/home/home-lineup";
import { SubscriptionBlock } from "@/components/home/subscription-block";
import { COLLECTION_HANDLES } from "@/lib/catalog/collections";
import { getSubscriptionShelves } from "@/lib/catalog/shelves";
import { getReassurances } from "@/lib/content/reassurance";
import { hasShopifyCredentials } from "@/lib/env";
import { getCollection } from "@/lib/shopify/storefront";

/** The homepage pairs Yego's roastery photographs with the Shopify coffee
 * shelf, the family's story, café directions, and subscription choices.
 */
export default async function HomePage() {
  if (!hasShopifyCredentials()) {
    // The brand story stands on its own without the catalogue; only the
    // commerce sections need Shopify.
    return (
      <main data-hero="slides">
        <Hero />
        <HomeAbout />
        <CafeBlock />
      </main>
    );
  }

  const [coffee, shelves, reassurances] = await Promise.all([
    getCollection(COLLECTION_HANDLES.coffee),
    getSubscriptionShelves(),
    getReassurances(),
  ]);

  return (
    <main data-hero="slides">
      <Hero />

      <HomeLineup
        products={coffee?.products ?? []}
        shipping={reassurances.shipping}
      />

      <HomeAbout />

      <CafeBlock />

      <SubscriptionBlock
        shelves={shelves}
        cancellation={reassurances.cancellation}
      />
    </main>
  );
}
