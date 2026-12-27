import { getEngagement } from "@/lib/mock/notices";

import { Engagement } from "./engagement";

export async function EngagementSection() {
  return <Engagement data={await getEngagement()} />;
}
