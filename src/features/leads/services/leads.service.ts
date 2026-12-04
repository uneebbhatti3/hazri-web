import { apiClient } from "@/lib/api/client";

import type { LeadInput } from "../schemas/lead.schema";

export async function submitLead(input: LeadInput): Promise<void> {
  await apiClient.post("/leads", input);
}
