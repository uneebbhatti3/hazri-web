import { Clock, Mail, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { Suspense } from "react";

import { siteConfig } from "@/config/site";
import { ContactForm } from "@/features/leads";

import { Badge } from "../kit/badge";
import { Container } from "../kit/container";
import { TabletFrame } from "../kit/device";
import { IconTile } from "../kit/icon-tile";
import { Sky } from "../kit/sky";
import { twoTone } from "../kit/two-tone";
import { PrincipalDashboard } from "../product-ui/principal-dashboard";

/** Two columns: who to reach and a small dashboard, then the form card. */
export function ContactPage() {
  const t = useTranslations("Contact");
  const email = siteConfig.contact.hello;

  return (
    <Sky grid className="overflow-hidden pt-36 pb-24 sm:pt-40 sm:pb-32">
      <Container className="grid items-start gap-12 lg:grid-cols-[1fr_1.25fr]">
        <div className="flex flex-col items-start gap-6">
          <Badge tone="white" dot>
            {t("eyebrow")}
          </Badge>
          <h1 className="display-heading">{t.rich("title", twoTone)}</h1>
          <p className="text-muted-foreground max-w-md text-lg">{t("lead")}</p>
          <dl className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <IconTile icon={Mail} tone="white" />
              <div>
                <dt className="text-muted-foreground text-sm">
                  {t("emailLabel")}
                </dt>
                <dd>
                  <a
                    href={`mailto:${email}`}
                    className="font-medium hover:underline"
                  >
                    <bdi dir="ltr">{email}</bdi>
                  </a>
                </dd>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <IconTile icon={MapPin} tone="white" />
              <div>
                <dt className="text-muted-foreground text-sm">
                  {t("cityLabel")}
                </dt>
                <dd className="font-medium">{t("city")}</dd>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <IconTile icon={Clock} tone="white" />
              <div>
                <dt className="text-muted-foreground text-sm">
                  {t("replyLabel")}
                </dt>
                <dd className="font-medium">{t("reply")}</dd>
              </div>
            </div>
          </dl>
          <div
            aria-hidden="true"
            className="relative mt-4 hidden h-64 w-full overflow-hidden rounded-xl lg:block"
          >
            <TabletFrame className="absolute start-0 top-0 w-[46rem]">
              <PrincipalDashboard />
            </TabletFrame>
          </div>
        </div>
        <div className="card-surface p-6 sm:p-10">
          <h2 className="mb-1 text-2xl font-semibold">{t("formTitle")}</h2>
          <p className="text-muted-foreground mb-8">{t("formLead")}</p>
          <Suspense fallback={<div className="min-h-[38rem]" />}>
            <ContactForm />
          </Suspense>
        </div>
      </Container>
    </Sky>
  );
}
