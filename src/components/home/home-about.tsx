import Image from "next/image";
import Link from "next/link";
import { Section } from "@/components/ui/section";
import { HOME } from "@/content/home";
import { IMAGES } from "@/content/images";

export function HomeAbout() {
  return (
    <Section
      aria-labelledby="home-about-heading"
      space="sm"
      innerClassName="grid items-end gap-stack-lg md:grid-cols-3 md:gap-12 lg:gap-16"
    >
      <Image
        {...IMAGES.founders}
        alt={IMAGES.founders.alt}
        sizes="(min-width: 768px) 56vw, 85vw"
        loading="lazy"
        className="w-full rounded-card md:col-span-2"
      />

      <div className="md:pb-stack-sm">
        <h2 id="home-about-heading" className="max-w-[19ch] text-h2">
          {HOME.about.heading}
        </h2>
        <p className="mt-stack-sm max-w-[42ch] text-body-l text-muted-foreground">
          {HOME.about.lede}
        </p>
        <Link
          href={HOME.about.cta.href}
          className="mt-stack-sm inline-flex min-h-12 items-center text-body-m font-bold text-accent underline underline-offset-4 hover:text-foreground"
        >
          {HOME.about.cta.label}
        </Link>
      </div>
    </Section>
  );
}
