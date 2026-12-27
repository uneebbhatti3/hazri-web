"use client";

import { useMutation } from "@tanstack/react-query";

import type { SaveInput } from "@/lib/mock/onboarding";

import * as service from "../services/onboarding.service";

/** Saves a step. A failed save is the caller's to show quietly: it never blocks moving on. */
export const useSaveStep = () =>
  useMutation({ mutationFn: (input: SaveInput) => service.saveStep(input) });

/** Creates the school. Safe to repeat: the data layer returns a finished school as it is. */
export const useCompleteSetup = () =>
  useMutation({ mutationFn: () => service.complete() });
