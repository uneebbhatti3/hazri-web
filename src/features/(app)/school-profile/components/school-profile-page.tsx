import { Forbidden } from "@/components/(app)/route-guard";
import { can, currentRoleId } from "@/config/permissions";
import { now } from "@/lib/mock/clock";
import { canEditSection, canViewSection } from "@/lib/mock/school-profile";
import { SECTIONS, type SectionId } from "@/lib/mock/school-profile-shared";

import { SchoolActionsProvider } from "./actions-provider";
import { DocumentsPreview } from "./documents-preview";
import { Part } from "./part";
import { Completeness, Glance, Header, History } from "./parts";
import { SectionCard } from "./section-cards";
import {
  CardSkeleton,
  HeaderSkeleton,
  StripSkeleton,
} from "./skeleton/skeletons";

/**
 * The school's own record. Each part streams in on its own. A section the role
 * has no key for is left out here, so its data is never requested or sent.
 */
export function SchoolProfilePage() {
  // Hiding is not security: the API will check the same keys.
  if (!can("school.view")) return <Forbidden />;
  const visible = SECTIONS.filter((s) => canViewSection(currentRoleId, s));
  const editable = Object.fromEntries(
    SECTIONS.map((s) => [s, canEditSection(currentRoleId, s)]),
  ) as Record<SectionId, boolean>;
  return (
    <SchoolActionsProvider
      editable={editable}
      currentYear={Number(now().date.slice(0, 4))}
    >
      <div className="grid gap-4">
        <Part fallback={<HeaderSkeleton />}>
          <Header />
        </Part>
        <Part fallback={<CardSkeleton rows={2} />}>
          <Completeness />
        </Part>
        <Part fallback={<StripSkeleton />}>
          <Glance />
        </Part>
        <div className="grid gap-4 lg:grid-cols-2">
          {visible.map((id) => (
            <Part key={id} fallback={<CardSkeleton />}>
              <SectionCard id={id} />
            </Part>
          ))}
        </div>
        <Part fallback={<CardSkeleton rows={6} />}>
          <DocumentsPreview />
        </Part>
        <Part fallback={<CardSkeleton rows={3} />}>
          <History />
        </Part>
      </div>
    </SchoolActionsProvider>
  );
}
