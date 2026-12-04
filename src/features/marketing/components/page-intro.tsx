import type { ReactNode } from "react";

import { PageContainer } from "./page-container";
import { Section } from "./section";

/** The opening of an inner page: the only h1, a lead, and optional extras. */
export function PageIntro({
  title,
  lead,
  children,
}: {
  title: string;
  lead: string;
  children?: ReactNode;
}) {
  return (
    <Section className="pb-10 sm:pb-12">
      <PageContainer className="flex flex-col items-start gap-6">
        <h1 className="display-heading max-w-4xl">{title}</h1>
        <p className="text-lead text-muted-foreground max-w-2xl">{lead}</p>
        {children}
      </PageContainer>
    </Section>
  );
}
