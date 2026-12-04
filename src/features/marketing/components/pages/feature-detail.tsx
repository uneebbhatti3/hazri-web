import {
  AlertTriangle,
  Award,
  BarChart3,
  Bell,
  BookOpenCheck,
  CalendarClock,
  CalendarDays,
  CheckCheck,
  Clock,
  Eye,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  History,
  Languages,
  Layers,
  ListChecks,
  LockKeyhole,
  Megaphone,
  MousePointerClick,
  Printer,
  Send,
  ShieldCheck,
  Smartphone,
  Upload,
  UserPlus,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useMessages, useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

import { PhoneFrame, TabletFrame, WindowFrame } from "../kit/device";
import { FloatingChip } from "../kit/floating-chip";
import { PopIn } from "../kit/pop-in";
import { twoTone } from "../kit/two-tone";
import { LedgerTable } from "../ledger-table";
import { LiveRegister } from "../live-register";
import { CapabilityGrid } from "../page/capability-grid";
import { FaqSection } from "../page/faq-section";
import { FeatureRows } from "../page/feature-rows";
import { PageHero } from "../page/page-hero";
import { RelatedFeatures, type FeatureLabel } from "../page/related-features";
import { ExamResultCard } from "../product-ui/exam-result-card";
import { FeeReceipt } from "../product-ui/fee-receipt";
import { LedgerRows } from "../product-ui/ledger-rows";
import { NoticeComposer } from "../product-ui/notice-composer";
import { NoticeList } from "../product-ui/notice-list";
import { ParentApp } from "../product-ui/parent-app";
import { PeopleList } from "../product-ui/people-list";
import { PrincipalDashboard } from "../product-ui/principal-dashboard";
import { TeacherDay } from "../product-ui/teacher-day";
import { TimetableGrid } from "../product-ui/timetable-grid";
import { UrduShowcase } from "../home/urdu-showcase";

export type FeatureId =
  | "attendance"
  | "fees"
  | "exams"
  | "students"
  | "timetable"
  | "notices"
  | "parentApp";

type Chip = {
  icon: LucideIcon;
  tone?: "blue" | "green" | "amber";
  /** Where the chip sits over the visual. */
  at: "top" | "bottom";
};

type Visual = { node: ReactNode; width: string; chip: Chip };

type Config = {
  hero: Visual;
  rows: readonly [Visual, Visual, Visual];
  caps: readonly (readonly [string, LucideIcon])[];
  related: readonly [FeatureLabel, FeatureLabel];
  /** An extra full section after the rows. */
  extra?: ReactNode;
};

const phone = (
  <PhoneFrame className="w-60" screenClassName="h-[29rem]">
    <ParentApp />
  </PhoneFrame>
);

const dashboard = (
  <div className="relative h-80 w-full overflow-hidden rounded-xl sm:h-96">
    <TabletFrame className="absolute start-0 top-0 w-[52rem]">
      <PrincipalDashboard />
    </TabletFrame>
  </div>
);

const CONFIG: Record<FeatureId, Config> = {
  attendance: {
    hero: {
      node: <LiveRegister rows={4} className="shadow-float rounded-xl" />,
      width: "max-w-xl",
      chip: { icon: CheckCheck, tone: "green", at: "top" },
    },
    rows: [
      {
        node: <LiveRegister rows={3} className="shadow-float rounded-xl" />,
        width: "max-w-lg",
        chip: { icon: Bell, at: "bottom" },
      },
      {
        node: dashboard,
        width: "max-w-xl",
        chip: { icon: BarChart3, at: "bottom" },
      },
      {
        node: phone,
        width: "max-w-60",
        chip: { icon: CheckCheck, tone: "green", at: "top" },
      },
    ],
    caps: [
      ["exceptions", MousePointerClick],
      ["late", Clock],
      ["leave", CalendarDays],
      ["editWindow", LockKeyhole],
      ["audit", History],
      ["reports", BarChart3],
    ],
    related: ["fees", "parentApp"],
  },
  fees: {
    hero: {
      node: <LedgerRows />,
      width: "max-w-sm",
      chip: { icon: CheckCheck, tone: "green", at: "bottom" },
    },
    rows: [
      {
        node: <FeeReceipt />,
        width: "max-w-sm",
        chip: { icon: FileText, at: "top" },
      },
      {
        node: (
          <div className="bg-background shadow-float w-full rounded-xl p-2">
            <LedgerTable />
          </div>
        ),
        width: "max-w-2xl",
        chip: { icon: History, tone: "amber", at: "bottom" },
      },
      {
        node: dashboard,
        width: "max-w-xl",
        chip: { icon: AlertTriangle, tone: "amber", at: "bottom" },
      },
    ],
    caps: [
      ["heads", Layers],
      ["plans", CalendarDays],
      ["siblings", Users],
      ["challans", FileText],
      ["receipts", Printer],
      ["defaulters", AlertTriangle],
    ],
    related: ["attendance", "parentApp"],
  },
  exams: {
    hero: {
      node: <ExamResultCard />,
      width: "max-w-md",
      chip: { icon: Award, at: "bottom" },
    },
    rows: [
      {
        node: <ExamResultCard compact />,
        width: "max-w-sm",
        chip: { icon: CheckCheck, tone: "green", at: "top" },
      },
      {
        node: (
          <div className="relative">
            <ExamResultCard
              compact
              className="absolute inset-0 translate-x-4 translate-y-4 rotate-2 opacity-60 rtl:-translate-x-4 rtl:-rotate-2"
            />
            <ExamResultCard compact className="relative" />
          </div>
        ),
        width: "max-w-sm",
        chip: { icon: Printer, at: "bottom" },
      },
      { node: phone, width: "max-w-60", chip: { icon: Bell, at: "top" } },
    ],
    caps: [
      ["schedule", CalendarDays],
      ["marks", ListChecks],
      ["grading", GraduationCap],
      ["positions", Award],
      ["reportCards", Printer],
      ["parents", Smartphone],
    ],
    related: ["attendance", "parentApp"],
  },
  students: {
    hero: {
      node: dashboard,
      width: "max-w-xl",
      chip: { icon: Users, at: "bottom" },
    },
    rows: [
      {
        node: <PeopleList kind="students" />,
        width: "max-w-md",
        chip: { icon: UserPlus, tone: "green", at: "top" },
      },
      {
        node: <PeopleList kind="staff" />,
        width: "max-w-md",
        chip: { icon: ShieldCheck, at: "bottom" },
      },
      {
        node: <PeopleList kind="students" />,
        width: "max-w-md",
        chip: { icon: FileSpreadsheet, tone: "green", at: "bottom" },
      },
    ],
    caps: [
      ["admissions", UserPlus],
      ["guardians", Users],
      ["sections", Layers],
      ["promotions", GraduationCap],
      ["roles", ShieldCheck],
      ["import", Upload],
    ],
    related: ["attendance", "exams"],
  },
  timetable: {
    hero: {
      node: <TimetableGrid className="shadow-float" />,
      width: "max-w-xl",
      chip: { icon: CheckCheck, tone: "green", at: "bottom" },
    },
    rows: [
      {
        node: (
          <WindowFrame>
            <TimetableGrid className="rounded-none border-0 shadow-none" />
          </WindowFrame>
        ),
        width: "max-w-xl",
        chip: { icon: AlertTriangle, tone: "amber", at: "bottom" },
      },
      {
        node: <TeacherDay />,
        width: "max-w-sm",
        chip: { icon: Clock, at: "top" },
      },
      {
        node: phone,
        width: "max-w-60",
        chip: { icon: CalendarClock, at: "top" },
      },
    ],
    caps: [
      ["periods", CalendarClock],
      ["teachers", Users],
      ["clashes", AlertTriangle],
      ["teacherDay", Clock],
      ["classView", Layers],
      ["phones", Smartphone],
    ],
    related: ["attendance", "notices"],
  },
  notices: {
    hero: {
      node: <NoticeComposer />,
      width: "max-w-md",
      chip: { icon: Send, at: "bottom" },
    },
    rows: [
      {
        node: <NoticeComposer />,
        width: "max-w-md",
        chip: { icon: Users, at: "top" },
      },
      {
        node: (
          <div className="bg-primary h-72 w-full overflow-hidden rounded-xl p-4">
            <NoticeList />
          </div>
        ),
        width: "max-w-md",
        chip: { icon: Eye, tone: "green", at: "bottom" },
      },
      { node: phone, width: "max-w-60", chip: { icon: Languages, at: "top" } },
    ],
    caps: [
      ["audience", Megaphone],
      ["readCount", Eye],
      ["urdu", Languages],
      ["anyPhone", Smartphone],
      ["history", History],
      ["teachers", BookOpenCheck],
    ],
    related: ["parentApp", "timetable"],
  },
  parentApp: {
    hero: {
      node: phone,
      width: "max-w-60",
      chip: { icon: CheckCheck, tone: "green", at: "top" },
    },
    rows: [
      {
        node: <FeeReceipt />,
        width: "max-w-sm",
        chip: { icon: Wallet, at: "top" },
      },
      {
        node: <ExamResultCard compact />,
        width: "max-w-sm",
        chip: { icon: Award, at: "bottom" },
      },
      {
        node: (
          <div className="bg-primary h-72 w-full overflow-hidden rounded-xl p-4">
            <NoticeList />
          </div>
        ),
        width: "max-w-md",
        chip: { icon: Megaphone, at: "bottom" },
      },
    ],
    caps: [
      ["attendance", CheckCheck],
      ["dues", Wallet],
      ["results", Award],
      ["notices", Megaphone],
      ["urdu", Languages],
      ["android", Smartphone],
    ],
    related: ["notices", "fees"],
    extra: <UrduShowcase />,
  },
};

const CHIP_AT = {
  top: "-top-12 -end-3 sm:-end-10",
  bottom: "-bottom-12 -start-3 sm:-start-10",
} as const;

function WithChip({
  visual,
  title,
  detail,
  pop = false,
}: {
  visual: Visual;
  title: string;
  detail: string;
  pop?: boolean;
}) {
  const { chip } = visual;
  const place = cn("absolute z-10 max-w-64", CHIP_AT[chip.at]);
  const node = (
    <FloatingChip
      icon={chip.icon}
      tone={chip.tone}
      tilt={chip.at === "top" ? 2 : -2}
      title={title}
      detail={detail}
      className={pop ? undefined : place}
    />
  );
  return (
    <div className={cn("relative mx-auto w-full min-w-0", visual.width)}>
      {visual.node}
      {pop ? <PopIn className={place}>{node}</PopIn> : node}
    </div>
  );
}

const ROW_KEYS = ["r1", "r2", "r3"] as const;
const FAQ_KEYS = ["q1", "q2", "q3", "q4"] as const;

/** One feature page: hero, three how-it-works rows, details, FAQ, related. */
export function FeatureDetailPage({ id }: { id: FeatureId }) {
  const t = useTranslations(`Feature.${id}`);
  const common = useTranslations("Feature.common");
  const nav = useTranslations("Nav");
  const config = CONFIG[id];
  const values = { name: siteConfig.name };
  // Each feature has its own capability keys, so read them as one object.
  const caps: Record<string, { title: string; body: string }> =
    useMessages().Feature[id].caps;

  return (
    <>
      <PageHero
        eyebrow={nav(id)}
        title={t.rich("hero.title", twoTone)}
        lead={t("hero.lead")}
        demo={common("demo")}
        secondary={{ href: "/features", label: common("all") }}
        visual={
          <div className="py-8">
            <WithChip
              visual={config.hero}
              title={t("hero.chip")}
              detail={t("hero.chipDetail")}
              pop
            />
          </div>
        }
      />
      <FeatureRows
        rows={ROW_KEYS.map((key, index) => ({
          title: t(`rows.${key}.title`),
          body: t(`rows.${key}.body`),
          visual: (
            <WithChip
              visual={config.rows[index]!}
              title={t(`rows.${key}.chip`)}
              detail={t(`rows.${key}.chipDetail`)}
            />
          ),
        }))}
      />
      {config.extra}
      <CapabilityGrid
        id="details-title"
        eyebrow={common("detailsEyebrow")}
        title={t.rich("capsTitle", twoTone)}
        items={config.caps.map(([key, icon]) => ({
          icon,
          title: caps[key]?.title ?? "",
          body: caps[key]?.body ?? "",
        }))}
      />
      <FaqSection
        className="bg-background"
        title={common("faqTitle", { feature: nav(id) })}
        lead={common("faqLead")}
        items={FAQ_KEYS.map((key) => ({
          id: key,
          question: t(`faq.${key}.q`, values),
          answer: t(`faq.${key}.a`, values),
        }))}
      />
      <RelatedFeatures title={common("related")} ids={config.related} />
    </>
  );
}
