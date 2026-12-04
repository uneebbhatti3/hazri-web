import { Reveal } from "@/components/motion/reveal";
import { useTranslations } from "next-intl";

import { ClosingInvite } from "../closing-invite";
import { ArrowLink } from "../links";
import { LiveRegister } from "../live-register";
import { PageContainer } from "../page-container";
import { PageIntro } from "../page-intro";
import { PhoneFrame } from "../phone-frame";
import { Section } from "../section";
import { TickList } from "../tick-list";

const PERIODS = ["one", "two", "three"] as const;

export function TeachersPage() {
  const t = useTranslations("Teachers");

  return (
    <>
      <PageIntro title={t("title")} lead={t("lead")} />

      <Section surface="sheet">
        <PageContainer className="grid items-start gap-12 lg:grid-cols-[1fr_26rem]">
          <div className="flex flex-col items-start gap-6 lg:sticky lg:top-28">
            <h2 className="title-heading">{t("register.title")}</h2>
            <p>{t("register.body")}</p>
            <TickList
              items={[
                t("register.oneHand"),
                t("register.keyboard"),
                t("register.own"),
              ]}
            />
            <ArrowLink href="/features/attendance">
              {t("register.link")}
            </ArrowLink>
          </div>
          <Reveal effect="zoom">
            <PhoneFrame>
              <div className="p-2">
                <LiveRegister />
              </div>
            </PhoneFrame>
          </Reveal>
        </PageContainer>
      </Section>

      <Section>
        <PageContainer className="grid gap-12 md:grid-cols-[3fr_2fr]">
          <div>
            <h2 className="title-heading">{t("timetable.title")}</h2>
            <p className="mt-4">{t("timetable.body")}</p>
            <table className="bg-background mt-6 w-full border">
              <caption className="text-muted-foreground pb-2 text-start">
                {t("timetable.caption")}
              </caption>
              <thead>
                <tr className="border-b">
                  <th scope="col" className="p-3 text-start font-medium">
                    {t("timetable.time")}
                  </th>
                  <th scope="col" className="p-3 text-start font-medium">
                    {t("timetable.lesson")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {PERIODS.map((id) => (
                  <tr key={id} className="border-b last:border-b-0">
                    <th scope="row" className="p-3 text-start font-semibold">
                      <bdi dir="ltr">{t(`timetable.${id}.time`)}</bdi>
                    </th>
                    <td className="p-3">{t(`timetable.${id}.lesson`)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-foreground self-start border-t-2 pt-5">
            <h2 className="text-2xl font-semibold">{t("notice.title")}</h2>
            <p className="mt-3">{t("notice.body")}</p>
          </div>
        </PageContainer>
      </Section>

      <ClosingInvite />
    </>
  );
}
