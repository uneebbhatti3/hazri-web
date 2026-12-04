import { useTranslations } from "next-intl";

import { Container } from "../kit/container";
import { Sky } from "../kit/sky";
import { ButtonLink } from "../links";

export function NotFoundPage() {
  const t = useTranslations("NotFound");

  return (
    <Sky grid className="overflow-hidden pt-40 pb-32">
      <Container className="flex flex-col items-center gap-6 text-center">
        <p
          aria-hidden="true"
          className="text-primary text-[8rem] leading-none font-semibold tracking-tighter tabular-nums sm:text-[12rem]"
        >
          404
        </p>
        <h1 className="title-heading">{t("title")}</h1>
        <p className="text-muted-foreground max-w-md text-lg">{t("body")}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href="/" arrow>
            {t("home")}
          </ButtonLink>
          <ButtonLink href="/features" variant="outline">
            {t("features")}
          </ButtonLink>
        </div>
      </Container>
    </Sky>
  );
}
