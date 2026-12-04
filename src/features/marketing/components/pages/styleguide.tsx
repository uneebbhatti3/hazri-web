import {
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  Wallet,
  Smartphone,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { Badge } from "../kit/badge";
import { Card, CardPanel, CardText } from "../kit/card";
import { PhoneFrame } from "../kit/device";
import { IconTile } from "../kit/icon-tile";
import { SectionHeading } from "../kit/section-heading";
import { Sky } from "../kit/sky";
import { twoTone } from "../kit/two-tone";
import { LedgerTable } from "../ledger-table";
import { ButtonLink } from "../links";
import { LiveRegister } from "../live-register";
import { ExamResultCard } from "../product-ui/exam-result-card";
import { FeeReceipt } from "../product-ui/fee-receipt";
import { HeroDevices } from "../product-ui/hero-devices";
import { NoticeList } from "../product-ui/notice-list";
import { ParentApp } from "../product-ui/parent-app";
import { TimetableGrid } from "../product-ui/timetable-grid";

const SWATCHES = [
  "primary",
  "primary-hover",
  "primary-deep",
  "primary-soft",
  "sky-1",
  "sky-2",
  "sky-3",
  "foreground",
  "muted-foreground",
  "subtle-heading",
  "muted",
  "border",
  "success",
  "danger",
  "warning",
] as const;

function Block({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-6 border-t py-14">
      <h2 className="text-muted-foreground text-sm font-semibold tracking-wide uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Internal reference page for the design system. Not indexed. */
export function StyleguidePage() {
  const t = useTranslations("Styleguide");

  return (
    <>
      <Sky grid className="overflow-hidden pt-36 pb-28">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 text-center sm:px-8">
          <Badge tone="white" dot>
            {t("badge")}
          </Badge>
          <h1 className="display-heading max-w-4xl">
            {t.rich("heroSample", twoTone)}
          </h1>
          <p className="text-muted-foreground max-w-xl text-lg">{t("body")}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <ButtonLink href="/contact" arrow>
              {t("primary")}
            </ButtonLink>
            <ButtonLink href="#screens" variant="outline">
              {t("secondary")}
            </ButtonLink>
          </div>
        </div>
        <HeroDevices className="mt-16 px-5 sm:px-8" />
      </Sky>

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Block title={t("colours")}>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {SWATCHES.map((name) => (
              <li key={name} className="flex flex-col gap-2 text-xs">
                <span
                  style={{ background: `var(--${name})` }}
                  className="h-16 rounded-xl border"
                />
                <code dir="ltr" className="text-start">
                  --{name}
                </code>
              </li>
            ))}
          </ul>
        </Block>

        <Block title={t("type")}>
          <SectionHeading
            eyebrow={t("badge")}
            title={t.rich("titleSample", twoTone)}
            lead={t("body")}
            action={
              <ButtonLink href="/features" variant="outline" arrow>
                {t("secondary")}
              </ButtonLink>
            }
          />
        </Block>

        <Block title={t("buttons")}>
          <div className="flex flex-wrap items-center gap-3">
            <ButtonLink href="/contact" arrow>
              {t("primary")}
            </ButtonLink>
            <ButtonLink href="/features" variant="outline">
              {t("secondary")}
            </ButtonLink>
            <Button>{t("primary")}</Button>
            <Button variant="outline">{t("secondary")}</Button>
          </div>
        </Block>

        <Block title={t("badges")}>
          <div className="flex flex-wrap items-center gap-3">
            <Badge>{t("register")}</Badge>
            <Badge tone="white" dot>
              {t("badge")}
            </Badge>
            <Badge tone="solid">{t("ledger")}</Badge>
            <span className="flex items-center gap-2">
              <IconTile icon={ClipboardCheck} />
              <IconTile icon={Wallet} tone="solid" />
              <IconTile icon={Smartphone} tone="white" />
            </span>
          </div>
        </Block>

        <Block title={t("cards")}>
          <div className="grid gap-5 md:grid-cols-3">
            {[false, true, false].map((highlighted, index) => (
              <Card key={index} highlighted={highlighted} className="gap-4 p-6">
                <div className="flex items-center justify-between">
                  <IconTile
                    icon={highlighted ? Wallet : ClipboardCheck}
                    tone={highlighted ? "glass" : "soft"}
                  />
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-5 rtl:-scale-x-100"
                  />
                </div>
                <h3 className="text-lg font-semibold">
                  {highlighted ? t("cardBlueTitle") : t("cardTitle")}
                </h3>
                <CardText>{t("cardText")}</CardText>
                <CardPanel className="mt-auto p-4">
                  <div className="flex h-20 items-end gap-2">
                    {[40, 65, 50, 90, 55, 70].map((h, i) => (
                      <span
                        key={i}
                        style={{ height: `${h}%` }}
                        className={
                          i === 3
                            ? "bg-primary flex-1 rounded-full"
                            : "bg-sky-2 flex-1 rounded-full"
                        }
                      />
                    ))}
                  </div>
                </CardPanel>
              </Card>
            ))}
          </div>
        </Block>

        <Block title={t("screens")}>
          <div id="screens" className="grid gap-8 lg:grid-cols-2 [&>*]:min-w-0">
            <div className="flex flex-col gap-3">
              <Badge>{t("register")}</Badge>
              <LiveRegister />
            </div>
            <div className="flex flex-col gap-3">
              <Badge>{t("ledger")}</Badge>
              <LedgerTable interactive />
              <FeeReceipt className="mt-6" />
            </div>
            <div className="flex flex-col gap-3">
              <Badge>{t("parent")}</Badge>
              <PhoneFrame>
                <ParentApp />
              </PhoneFrame>
            </div>
            <div className="flex flex-col gap-3">
              <Badge>{t("exam")}</Badge>
              <ExamResultCard />
              <Badge className="mt-6 self-start">{t("timetable")}</Badge>
              <TimetableGrid />
              <Badge className="mt-6 self-start">{t("notices")}</Badge>
              <div className="sky-soft rounded-xl p-4">
                <NoticeList />
              </div>
              <p className="text-muted-foreground flex items-center gap-2 text-sm">
                <CheckCircle2
                  aria-hidden="true"
                  className="text-primary size-4"
                />
                {t("body")}
              </p>
            </div>
          </div>
        </Block>
      </div>
    </>
  );
}
