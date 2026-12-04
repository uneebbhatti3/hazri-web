import { Clock, FileWarning, PhoneMissed } from "lucide-react";
import { useTranslations } from "next-intl";

import { Reveal } from "@/components/motion/reveal";

import { Card, CardPanel, CardText } from "../kit/card";
import { Container } from "../kit/container";
import { IconTile } from "../kit/icon-tile";
import { SectionHeading } from "../kit/section-heading";
import { twoTone } from "../kit/two-tone";
import { ButtonLink } from "../links";
import { useMoney } from "../product-ui/use-money";

// Minutes lost to roll call, Monday to Friday, in one school.
const LOST = [14, 11, 16, 12, 15] as const;
const DAYS = ["mon", "tue", "wed", "thu", "fri"] as const;

function RollCallChart() {
  const t = useTranslations("Home.problem.registers");
  const days = useTranslations("Product.timetable.days");
  const max = Math.max(...LOST);
  return (
    <CardPanel className="p-4">
      <p className="text-muted-foreground mb-3 text-xs font-medium">
        {t("chart")}
      </p>
      <ul className="flex h-24 items-end gap-2.5">
        {LOST.map((minutes, index) => (
          <li
            key={DAYS[index]}
            className="flex h-full flex-1 flex-col items-center justify-end gap-1"
          >
            <span className="text-[0.6875rem] font-semibold tabular-nums">
              {minutes}
            </span>
            <span
              aria-hidden="true"
              style={{ height: `${(minutes / max) * 100}%` }}
              className={
                minutes === max
                  ? "bg-danger w-full max-w-8 rounded-full"
                  : "bg-sky-2 w-full max-w-8 rounded-full"
              }
            />
            <span className="text-muted-foreground text-[0.6875rem]">
              {days(DAYS[index])}
            </span>
          </li>
        ))}
      </ul>
    </CardPanel>
  );
}

function FeeMismatch() {
  const t = useTranslations("Home.problem.fees");
  const product = useTranslations("Product");
  const money = useMoney();
  return (
    <CardPanel className="flex flex-col gap-3 p-4 text-sm">
      <p className="flex items-center justify-between gap-2">
        <span className="font-semibold">{product("people.hassan")}</span>
        <span className="text-muted-foreground text-xs">
          <bdi>{product("className", { name: "8-A" })}</bdi>
        </span>
      </p>
      <dl className="flex flex-col gap-1.5">
        <div className="bg-muted flex justify-between rounded-md px-3 py-2">
          <dt>{t("book")}</dt>
          <dd className="font-medium tabular-nums">
            <bdi dir="ltr">{money(5_100)}</bdi>
          </dd>
        </div>
        <div className="bg-danger/5 ring-danger/20 flex justify-between rounded-md px-3 py-2 ring-1">
          <dt>{t("sheet")}</dt>
          <dd className="text-danger font-medium tabular-nums">
            <bdi dir="ltr">{money(4_100)}</bdi>
          </dd>
        </div>
      </dl>
      <span className="bg-danger text-primary-foreground inline-flex items-center gap-1 self-start rounded-full px-2.5 py-0.5 text-xs font-semibold">
        <FileWarning aria-hidden="true" className="size-3.5" />
        {t("mismatch")}
      </span>
    </CardPanel>
  );
}

function MissedCalls() {
  const t = useTranslations("Home.problem.calls");
  return (
    <div className="relative mt-2 flex flex-col gap-2">
      {(["c1", "c2", "c3"] as const).map((key, index) => (
        <div
          key={key}
          style={{ marginInline: `${index * 0.5}rem` }}
          className="bg-background shadow-card flex items-center gap-3 rounded-xl border p-3 text-sm"
        >
          <span
            aria-hidden="true"
            className="bg-danger/10 text-danger flex size-8 items-center justify-center rounded-full"
          >
            <PhoneMissed className="size-4" />
          </span>
          <span className="leading-tight">
            <span className="block font-semibold">{t("missed")}</span>
            <span className="text-muted-foreground block text-xs">
              {t(key)}
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}

const CARDS = [
  { key: "registers", icon: Clock, visual: <RollCallChart /> },
  { key: "fees", icon: FileWarning, visual: <FeeMismatch /> },
  { key: "calls", icon: PhoneMissed, visual: <MissedCalls /> },
] as const;

export function Problem() {
  const t = useTranslations("Home.problem");

  return (
    <section aria-labelledby="problem-title" className="py-20 sm:py-28">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          id="problem-title"
          eyebrow={t("eyebrow")}
          title={t.rich("title", twoTone)}
          lead={t("lead")}
          action={
            <ButtonLink href="#how-it-works" variant="outline" arrow>
              {t("action")}
            </ButtonLink>
          }
        />
        <Reveal group className="grid gap-5 md:grid-cols-3">
          {CARDS.map(({ key, icon, visual }, index) => (
            <Card key={key} highlighted={index === 1} className="gap-4 p-6">
              <IconTile icon={icon} tone={index === 1 ? "glass" : "soft"} />
              <h3 className="text-xl font-semibold tracking-tight">
                {t(`${key}.title`)}
              </h3>
              <CardText>{t(`${key}.body`)}</CardText>
              <div className="mt-auto pt-2">{visual}</div>
            </Card>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
