"use client";

import { useMutation } from "@tanstack/react-query";

import type { Lead } from "../schemas/lead.schema";
import { createLead } from "../services/leads.service";

export function useCreateLead() {
  return useMutation({ mutationFn: (lead: Lead) => createLead(lead) });
}
