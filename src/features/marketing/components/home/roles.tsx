import { CheckCheck, Printer } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

import { Badge } from "../kit/badge";
import { Container } from "../kit/container";
import { TabletFrame } from "../kit/device";
import { FloatingChip } from "../kit/floating-chip";
import { SectionHeading } from "../kit/section-heading";
import { twoTone } from "../kit/two-tone";
import { ButtonLink } from "../links";
import { LiveRegister } from "../live-register";
import { LedgerRows } from "../product-ui/ledger-rows";
import { PrincipalDashboard } from "../product-ui/principal-dashboard";

function RoleCard({
  id,
  href,
  flip,
  visual,
  visualClassName,
}: {
  id: "owners" | "teachers" | "admin";
  href: string;
  flip: boolean;
  visual: ReactNode;
  visualClassName?: string;
}) {
  const t = useTranslations(`Home.roles.${id}`);
  return (
    <article className="card-surface grid overflow-hidden md:grid-cols-2">
      <div
        className={cn(
          "flex flex-col items-start justify-center gap-4 p-8 sm:p-10",
          flip && "md:order-2",
        )}
      >
        <Badge>{t("badge")}</Badge>
        <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {t("title")}
        </h3>
        <p className="text-muted-foreground max-w-md text-lg">{t("body")}</p>
        <ButtonLink href={href} arrow className="mt-2">
          {t("link")}
        </ButtonLink>
      </div>
      <div
        className={cn(
          "sky-soft relative flex min-h-72 items-center justify-center overflow-hidden p-6 sm:p-10",
          visualClassName,
        )}
      >
        {visual}
      </div>
    </article>
  );
}

/** Three wide cards, one per role, alternating sides (Fondo add-ons). */
export function Roles() {
  const t = useTranslations("Home.roles");
  const chips = useTranslations("Home.tabs.attendance");
  const fees = useTranslations("Home.tabs.fees");

  return (
    <section aria-labelledby="roles-title" className="py-20 sm:py-28">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          id="roles-title"
          align="center"
          eyebrow={t("eyebrow")}
          title={t.rich("title", twoTone)}
        />
        <Reveal group className="flex flex-col gap-6">
          <RoleCard
            id="owners"
            href="/for/owners"
            flip={false}
            visualClassName="h-80 sm:h-96"
            visual={
              <TabletFrame className="absolute start-10 top-10 w-[52rem]">
                <PrincipalDashboard />
              </TabletFrame>
            }
          />
          <RoleCard
            id="teachers"
            href="/for/teachers"
            flip
            visual={
              <div className="relative w-full max-w-lg">
                <LiveRegister rows={3} className="shadow-float rounded-xl" />
                <FloatingChip
                  icon={CheckCheck}
                  tone="green"
                  tilt={-2}
                  title={chips("chipA")}
                  detail={chips("chipADetail")}
                  className="absolute -end-4 -top-8"
                />
              </div>
            }
          />
          <RoleCard
            id="admin"
            href="/for/admin-staff"
            flip={false}
            visual={
              <div className="relative w-full max-w-xs">
                <LedgerRows />
                <FloatingChip
                  icon={Printer}
                  tilt={2}
                  title={fees("chipA")}
                  detail={fees("chipADetail")}
                  className="absolute -start-10 -bottom-8"
                />
              </div>
            }
          />
        </Reveal>
      </Container>
    </section>
  );
}
