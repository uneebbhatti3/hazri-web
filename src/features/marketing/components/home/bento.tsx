import {
  BookOpenCheck,
  CalendarClock,
  ClipboardCheck,
  Megaphone,
  Smartphone,
  Wallet,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Reveal } from "@/components/motion/reveal";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";

import { Container } from "../kit/container";
import { PhoneFrame } from "../kit/device";
import { SectionHeading } from "../kit/section-heading";
import { twoTone } from "../kit/two-tone";
import { ButtonLink } from "../links";
import { LiveRegister } from "../live-register";
import { ExamResultCard } from "../product-ui/exam-result-card";
import { FeeReceipt } from "../product-ui/fee-receipt";
import { LedgerRows } from "../product-ui/ledger-rows";
import { NoticeList } from "../product-ui/notice-list";
import { ParentApp } from "../product-ui/parent-app";
import { TimetableGrid } from "../product-ui/timetable-grid";

/** Six feature cards with working product UI inside (Sasflo, HubTub). */
export function Bento() {
  const t = useTranslations("Home.bento");
  const card = (
    id: "attendance" | "fees" | "exams" | "notices" | "timetable" | "parent",
  ) => ({
    name: t(`${id}.title`),
    description: t(`${id}.body`),
    cta: t("more", { name: t(`${id}.title`) }),
  });

  return (
    <section aria-labelledby="bento-title" className="py-20 sm:py-28">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          id="bento-title"
          eyebrow={t("eyebrow")}
          title={t.rich("title", twoTone)}
          action={
            <ButtonLink href="/features" variant="outline" arrow>
              {t("action")}
            </ButtonLink>
          }
        />
        <Reveal>
          <BentoGrid>
            <BentoCard
              {...card("attendance")}
              href="/features/attendance"
              Icon={ClipboardCheck}
              className="md:col-span-2"
              background={<LiveRegister rows={4} />}
            />
            <BentoCard
              {...card("fees")}
              href="/features/fees"
              Icon={Wallet}
              className="lg:row-span-2"
              backgroundClassName="sky-soft flex flex-1 flex-col items-center justify-center gap-5 px-6 pt-8 pb-10"
              background={
                <>
                  <LedgerRows />
                  <FeeReceipt />
                </>
              }
            />
            <BentoCard
              {...card("exams")}
              href="/features/exams"
              Icon={BookOpenCheck}
              background={<ExamResultCard compact />}
            />
            <BentoCard
              {...card("notices")}
              href="/features/notices"
              Icon={Megaphone}
              highlighted
              background={
                <div className="h-60 overflow-hidden">
                  <NoticeList />
                </div>
              }
            />
            <BentoCard
              {...card("timetable")}
              href="/features/timetable"
              Icon={CalendarClock}
              className="md:col-span-2"
              background={<TimetableGrid />}
            />
            <BentoCard
              {...card("parent")}
              href="/features/parent-app"
              Icon={Smartphone}
              backgroundClassName="sky-soft flex h-72 justify-center overflow-hidden px-6 pt-6 pb-0"
              background={
                <PhoneFrame className="w-60" screenClassName="h-[29rem]">
                  <ParentApp />
                </PhoneFrame>
              }
            />
          </BentoGrid>
        </Reveal>
      </Container>
    </section>
  );
}
