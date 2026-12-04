"use client";

import { useMutation } from "@tanstack/react-query";

import type { LeadInput } from "../schemas/lead.schema";
import { submitLead } from "../services/leads.service";

export function useSubmitLead() {
  return useMutation({ mutationFn: (input: LeadInput) => submitLead(input) });
}
