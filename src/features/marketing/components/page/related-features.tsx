import { useTranslations } from "next-intl";

import { featureLinks } from "@/components/layout/navigation";
import { Reveal } from "@/components/motion/reveal";
import { Link } from "@/i18n/navigation";

import { Container } from "../kit/container";
import { IconTile } from "../kit/icon-tile";
import { ButtonArrow } from "../links";

export type FeatureLabel = (typeof featureLinks)[number]["label"];

/** Link cards to other feature pages. */
export function RelatedFeatures({
  title,
  ids,
}: {
  title: string;
  ids: readonly FeatureLabel[];
}) {
  const nav = useTranslations("Nav");
  const links = featureLinks.filter((link) => ids.includes(link.label));

  return (
    <section aria-labelledby="related-title" className="py-20 sm:py-24">
      <Container className="flex flex-col gap-8">
        <h2
          id="related-title"
          className="text-2xl font-semibold tracking-tight"
        >
          {title}
        </h2>
        <Reveal group className="grid gap-5 md:grid-cols-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="card-surface group/button flex items-center gap-5 p-6 transition-transform hover:-translate-y-0.5 motion-reduce:hover:translate-y-0"
            >
              <IconTile icon={link.icon} size="lg" />
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="text-lg font-semibold">{nav(link.label)}</span>
                <span className="text-muted-foreground">
                  {nav(`desc.${link.label}`)}
                </span>
              </span>
              <span className="text-primary">
                <ButtonArrow />
              </span>
            </Link>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
