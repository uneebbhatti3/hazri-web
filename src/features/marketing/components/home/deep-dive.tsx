import {
  BadgeCheck,
  Bell,
  CheckCheck,
  Printer,
  Scale,
  Trophy,
  FileText,
  CalendarCheck,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { Container } from "../kit/container";
import { PhoneFrame } from "../kit/device";
import { FloatingChip } from "../kit/floating-chip";
import { SectionHeading } from "../kit/section-heading";
import { twoTone } from "../kit/two-tone";
import { LedgerTable } from "../ledger-table";
import { LiveRegister } from "../live-register";
import { ExamResultCard } from "../product-ui/exam-result-card";
import { FeeReceipt } from "../product-ui/fee-receipt";
import { ParentApp } from "../product-ui/parent-app";

import { ProductTabs } from "./product-tabs";

type Key = "attendance" | "fees" | "exams" | "parents";

const CHIP_ICONS: Record<Key, [LucideIcon, LucideIcon]> = {
  attendance: [CheckCheck, Bell],
  fees: [Printer, Scale],
  exams: [FileText, Trophy],
  parents: [CalendarCheck, BadgeCheck],
};

function Panel({ id, children }: { id: Key; children: ReactNode }) {
  const t = useTranslations(`Home.tabs.${id}`);
  const [A, B] = CHIP_ICONS[id];
  return (
    <div className="relative w-full max-w-xl">
      {children}
      <FloatingChip
        icon={A}
        tone="green"
        tilt={2}
        title={t("chipA")}
        detail={t("chipADetail")}
        className="absolute -start-4 -top-12 z-10 hidden sm:flex lg:-start-14"
      />
      <FloatingChip
        icon={B}
        tilt={-2}
        title={t("chipB")}
        detail={t("chipBDetail")}
        className="absolute -end-4 -bottom-12 z-10 hidden sm:flex lg:-end-14"
      />
    </div>
  );
}

/** Tabbed product deep dive. */
export function DeepDive() {
  const t = useTranslations("Home.tabs");

  const items = [
    {
      value: "attendance",
      label: t("attendance.label"),
      text: t("attendance.text"),
      panel: (
        <Panel id="attendance">
          <LiveRegister rows={5} className="shadow-float rounded-xl" />
        </Panel>
      ),
    },
    {
      value: "fees",
      label: t("fees.label"),
      text: t("fees.text"),
      panel: (
        <Panel id="fees">
          <div className="flex flex-col items-center gap-6">
            <div className="shadow-float w-full rounded-xl">
              <LedgerTable />
            </div>
            <FeeReceipt className="hidden sm:block" />
          </div>
        </Panel>
      ),
    },
    {
      value: "exams",
      label: t("exams.label"),
      text: t("exams.text"),
      panel: (
        <Panel id="exams">
          <ExamResultCard className="shadow-float" />
        </Panel>
      ),
    },
    {
      value: "parents",
      label: t("parents.label"),
      text: t("parents.text"),
      panel: (
        <Panel id="parents">
          <PhoneFrame className="mx-auto">
            <ParentApp />
          </PhoneFrame>
        </Panel>
      ),
    },
  ];

  return (
    <section aria-labelledby="tabs-title" className="py-20 sm:py-28">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          id="tabs-title"
          eyebrow={t("eyebrow")}
          title={t.rich("title", twoTone)}
          lead={t("lead")}
        />
        <ProductTabs items={items} listLabel={t("listLabel")} />
      </Container>
    </section>
  );
}
