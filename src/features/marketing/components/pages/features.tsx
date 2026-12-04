import { useTranslations } from "next-intl";

import { featureLinks } from "@/components/layout/navigation";
import { Reveal } from "@/components/motion/reveal";
import { Link } from "@/i18n/navigation";

import { Comparison } from "../home/comparison";
import { Hub } from "../home/hub";
import { Card, CardText } from "../kit/card";
import { Container } from "../kit/container";
import { TabletFrame } from "../kit/device";
import { IconTile } from "../kit/icon-tile";
import { PopIn } from "../kit/pop-in";
import { SectionHeading } from "../kit/section-heading";
import { twoTone } from "../kit/two-tone";
import { ButtonArrow } from "../links";
import { PageHero } from "../page/page-hero";
import { PrincipalDashboard } from "../product-ui/principal-dashboard";

/** All modules: hero with the dashboard, the module grid, hub and comparison. */
export function FeaturesPage() {
  const t = useTranslations("FeaturesPage");
  const nav = useTranslations("Nav");

  return (
    <>
      <PageHero
        layout="center"
        eyebrow={t("eyebrow")}
        title={t.rich("title", twoTone)}
        lead={t("lead")}
        demo={t("demo")}
        visual={
          <PopIn
            variant="device"
            className="relative mx-auto h-[22rem] max-w-5xl overflow-hidden sm:h-[30rem]"
          >
            <TabletFrame className="absolute start-1/2 top-0 w-[60rem] -translate-x-1/2 rtl:translate-x-1/2">
              <PrincipalDashboard />
            </TabletFrame>
          </PopIn>
        }
        className="pb-0 sm:pb-0"
      />
      <section aria-labelledby="modules-title" className="py-20 sm:py-28">
        <Container className="flex flex-col gap-12">
          <SectionHeading
            id="modules-title"
            align="center"
            eyebrow={t("modulesEyebrow")}
            title={t.rich("modulesTitle", twoTone)}
          />
          <Reveal group className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featureLinks.map((link, index) => (
              <Card
                key={link.href}
                highlighted={index === 0}
                className={index === 0 ? "sm:col-span-2" : undefined}
              >
                <Link
                  href={link.href}
                  className="group/button flex h-full flex-col gap-3 p-6"
                >
                  <IconTile
                    icon={link.icon}
                    tone={index === 0 ? "glass" : "soft"}
                    size={index === 0 ? "lg" : "md"}
                  />
                  <h3
                    className={
                      index === 0
                        ? "mt-2 text-2xl font-semibold tracking-tight"
                        : "mt-2 text-lg font-semibold"
                    }
                  >
                    {nav(link.label)}
                  </h3>
                  <CardText
                    className={index === 0 ? "max-w-sm text-lg" : undefined}
                  >
                    {nav(`desc.${link.label}`)}
                  </CardText>
                  <span className="text-primary mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-semibold group-data-[tone=blue]/card:text-white">
                    {t("more")}
                    <ButtonArrow />
                  </span>
                </Link>
              </Card>
            ))}
          </Reveal>
        </Container>
      </section>
      <Hub />
      <Comparison />
    </>
  );
}
