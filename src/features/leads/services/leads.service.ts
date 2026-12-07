import { apiClient } from "@/lib/api/client";

import { type LeadInput, toContactRequest } from "../schemas/lead.schema";

export async function submitLead(input: LeadInput): Promise<void> {
  await apiClient.post("/v1/contact", toContactRequest(input));
}
