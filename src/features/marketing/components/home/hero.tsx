import { CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { Badge } from "../kit/badge";
import { Sky } from "../kit/sky";
import { twoTone } from "../kit/two-tone";
import { ButtonLink } from "../links";
import { HeroDevices } from "../product-ui/hero-devices";

const TRUST = ["urdu", "phone", "separate"] as const;

export function Hero() {
  const t = useTranslations("Home.hero");

  return (
    <Sky grid className="overflow-hidden pt-36 pb-24 sm:pt-40 sm:pb-32">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 text-center sm:px-8">
        <Badge tone="white" dot>
          {t("badge")}
        </Badge>
        <h1 className="display-heading max-w-4xl">
          {t.rich("title", twoTone)}
        </h1>
        <p className="text-muted-foreground max-w-[36rem] text-lg text-pretty">
          {t("lead")}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href="/contact" arrow>
            {t("demo")}
          </ButtonLink>
          <ButtonLink href="#how-it-works" variant="outline">
            {t("how")}
          </ButtonLink>
        </div>
        <ul className="text-muted-foreground flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
          {TRUST.map((key) => (
            <li key={key} className="flex items-center gap-1.5">
              <CheckCircle2
                aria-hidden="true"
                className="text-primary size-4"
              />
              {t(`trust.${key}`)}
            </li>
          ))}
        </ul>
      </div>
      <HeroDevices className="mt-16 px-5 sm:px-8" />
    </Sky>
  );
}
