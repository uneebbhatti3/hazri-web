import { apiClient } from "@/lib/api/client";

import type { Lead } from "../schemas/lead.schema";

export async function createLead(lead: Lead): Promise<void> {
  await apiClient.post("/v1/leads", lead);
}
