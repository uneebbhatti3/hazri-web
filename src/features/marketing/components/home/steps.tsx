import {
  ClipboardCheck,
  FileSpreadsheet,
  School,
  Smartphone,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Reveal } from "@/components/motion/reveal";

import { Container } from "../kit/container";
import { IconTile } from "../kit/icon-tile";
import { SectionHeading } from "../kit/section-heading";
import { twoTone } from "../kit/two-tone";

const STEPS = [
  { key: "setup", icon: School },
  { key: "import", icon: FileSpreadsheet },
  { key: "mark", icon: ClipboardCheck },
  { key: "parents", icon: Smartphone },
] as const;

/** Four steps on a connecting line (HubTub). A vertical timeline on mobile. */
export function Steps() {
  const t = useTranslations("Home.steps");

  return (
    <section
      id="how-it-works"
      aria-labelledby="steps-title"
      className="bg-muted scroll-mt-24 py-20 sm:py-28"
    >
      <Container className="flex flex-col gap-14">
        <SectionHeading
          id="steps-title"
          align="center"
          eyebrow={t("eyebrow")}
          title={t.rich("title", twoTone)}
          lead={t("lead")}
        />
        <Reveal
          as="ol"
          group
          className="border-sky-3 ms-3 grid gap-8 border-s-2 border-dashed ps-6 md:ms-0 md:grid-cols-4 md:gap-5 md:border-s-0 md:ps-0"
        >
          {STEPS.map(({ key, icon }, index) => (
            <li key={key} className="relative flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="bg-primary text-primary-foreground shadow-glow relative z-10 rounded-full px-3 py-1 text-[0.8125rem] font-semibold max-md:-ms-[2.6rem]">
                  {t("step", { n: index + 1 })}
                </span>
                {index < STEPS.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className="from-primary/50 to-sky-3 hidden h-px flex-1 bg-linear-to-r md:block rtl:bg-linear-to-l"
                  />
                ) : null}
              </div>
              <div className="card-surface flex flex-1 flex-col gap-3 p-6 md:min-h-72">
                <h3 className="text-lg font-semibold tracking-tight">
                  {t(`${key}.title`)}
                </h3>
                <p className="text-muted-foreground">{t(`${key}.body`)}</p>
                <IconTile
                  icon={icon}
                  size="lg"
                  className="mt-auto self-center"
                />
              </div>
            </li>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
