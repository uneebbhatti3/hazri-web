import { CheckCheck, Printer, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { featureLinks } from "@/components/layout/navigation";
import { Reveal } from "@/components/motion/reveal";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";
import { siteConfig } from "@/config/site";

import { Container } from "../kit/container";
import { TabletFrame } from "../kit/device";
import { FloatingChip } from "../kit/floating-chip";
import { PopIn } from "../kit/pop-in";
import { SectionHeading } from "../kit/section-heading";
import { twoTone } from "../kit/two-tone";
import { LiveRegister } from "../live-register";
import { DayTimeline } from "../page/day-timeline";
import { FaqSection } from "../page/faq-section";
import { PageHero } from "../page/page-hero";
import type { FeatureLabel } from "../page/related-features";
import { ExamResultCard } from "../product-ui/exam-result-card";
import { FeeReceipt } from "../product-ui/fee-receipt";
import { LedgerRows } from "../product-ui/ledger-rows";
import { NoticeList } from "../product-ui/notice-list";
import { PeopleList } from "../product-ui/people-list";
import { PrincipalDashboard } from "../product-ui/principal-dashboard";
import { TeacherDay } from "../product-ui/teacher-day";

export type RoleId = "owners" | "teachers" | "adminStaff";

const MODULE_VISUALS: Partial<Record<FeatureLabel, ReactNode>> = {
  attendance: <LiveRegister rows={3} />,
  fees: <LedgerRows />,
  exams: <ExamResultCard compact />,
  students: <PeopleList kind="students" />,
  timetable: <TeacherDay />,
  notices: <NoticeList />,
};

const ROLES: Record<
  RoleId,
  {
    modules: readonly [FeatureLabel, FeatureLabel, FeatureLabel];
    hero: ReactNode;
  }
> = {
  owners: {
    modules: ["attendance", "fees", "notices"],
    hero: (
      <div className="relative h-[24rem] sm:h-[28rem]">
        <PopIn
          variant="device"
          className="absolute inset-0 overflow-hidden rounded-xl"
        >
          <TabletFrame className="absolute start-0 top-0 w-[52rem]">
            <PrincipalDashboard />
          </TabletFrame>
        </PopIn>
      </div>
    ),
  },
  teachers: {
    modules: ["attendance", "exams", "timetable"],
    hero: <LiveRegister rows={4} className="shadow-float rounded-xl" />,
  },
  adminStaff: {
    modules: ["fees", "students", "notices"],
    hero: (
      <div className="mx-auto flex max-w-md flex-col gap-5">
        <LedgerRows />
        <FeeReceipt />
      </div>
    ),
  },
};

const CHIP_ICONS = {
  owners: Wallet,
  teachers: CheckCheck,
  adminStaff: Printer,
} as const;
const DAY_KEYS = ["t1", "t2", "t3", "t4", "t5"] as const;
const FAQ_KEYS = ["q1", "q2", "q3", "q4"] as const;

/** A role page: tailored hero, a day with Hazri, three modules, FAQ. */
export function RolePage({ id }: { id: RoleId }) {
  const t = useTranslations(`Role.${id}`);
  const common = useTranslations("Role.common");
  const nav = useTranslations("Nav");
  const bento = useTranslations("Home.bento");
  const role = ROLES[id];
  const values = { name: siteConfig.name };

  return (
    <>
      <PageHero
        eyebrow={t("hero.eyebrow")}
        title={t.rich("hero.title", twoTone)}
        lead={t("hero.lead")}
        demo={common("demo")}
        secondary={{ href: "/features", label: common("features") }}
        visual={
          <div className="relative py-6">
            {role.hero}
            <PopIn className="absolute -start-3 -bottom-2 z-10 sm:-start-8">
              <FloatingChip
                icon={CHIP_ICONS[id]}
                tone="green"
                tilt={-2}
                title={t("hero.chip")}
                detail={t("hero.chipDetail")}
              />
            </PopIn>
          </div>
        }
      />
      <DayTimeline
        eyebrow={common("dayEyebrow")}
        title={t.rich("dayTitle", twoTone)}
        entries={DAY_KEYS.map((key) => ({
          time: t(`day.${key}.time`),
          title: t(`day.${key}.title`),
          body: t(`day.${key}.body`),
        }))}
      />
      <section
        aria-labelledby="modules-title"
        className="bg-muted py-20 sm:py-28"
      >
        <Container className="flex flex-col gap-12">
          <SectionHeading
            id="modules-title"
            align="center"
            eyebrow={common("modulesEyebrow")}
            title={t.rich("modulesTitle", twoTone)}
          />
          <Reveal>
            <BentoGrid>
              {role.modules.map((label, index) => {
                const link = featureLinks.find((item) => item.label === label)!;
                return (
                  <BentoCard
                    key={label}
                    name={nav(label)}
                    description={nav(`desc.${label}`)}
                    cta={bento("more", { name: nav(label) })}
                    href={link.href}
                    Icon={link.icon}
                    highlighted={index === 1}
                    background={
                      <div className="h-64 overflow-hidden [mask-image:linear-gradient(to_bottom,#000_70%,transparent)]">
                        {MODULE_VISUALS[label]}
                      </div>
                    }
                  />
                );
              })}
            </BentoGrid>
          </Reveal>
        </Container>
      </section>
      <FaqSection
        className="bg-background"
        title={common("faqTitle")}
        lead={t("faqLead")}
        items={FAQ_KEYS.map((key) => ({
          id: key,
          question: t(`faq.${key}.q`, values),
          answer: t(`faq.${key}.a`, values),
        }))}
      />
    </>
  );
}
