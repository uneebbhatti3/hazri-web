"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { useRouter } from "@/i18n/navigation";
import type { Audience } from "@/lib/mock/notices-shared";

import type { NoticeInput } from "../schemas/notice.schema";
import type { ActionResult } from "../server/actions";
import * as service from "../services/notices.service";

/** Runs a change and, when it works, re-renders the page so every part shows it. */
function useRefreshing<T>(fn: (input: T) => Promise<ActionResult>) {
  const router = useRouter();
  return useMutation({
    mutationFn: fn,
    onSuccess: (result) => {
      if (result.ok) router.refresh();
    },
  });
}

export const useCreateNotice = () =>
  useRefreshing((i: NoticeInput) => service.createNotice(i));
export const useUpdateNotice = (id: string) =>
  useRefreshing((i: NoticeInput) => service.updateNotice(id, i));
export const usePublishNow = () =>
  useRefreshing((id: string) => service.publishNow(id));
export const useUnpublish = () =>
  useRefreshing((id: string) => service.unpublish(id));
export const useDuplicateNotice = () =>
  useRefreshing((id: string) => service.duplicateNotice(id));
export const useDeleteNotice = () =>
  useRefreshing((id: string) => service.deleteNotice(id));
export const useMarkRead = () =>
  useRefreshing((id: string) => service.markRead(id));
export const useMarkAllRead = () => useRefreshing(() => service.markAllRead());

export const useNotice = (id: string | null) =>
  useQuery({
    queryKey: ["notices", "detail", id],
    queryFn: () => service.getNotice(id!),
    enabled: id !== null,
    staleTime: 0,
  });
export const useReadStatus = (id: string, enabled: boolean) =>
  useQuery({
    queryKey: ["notices", "read", id],
    queryFn: () => service.getReadStatus(id),
    enabled,
    staleTime: 0,
  });
export const useNotYetRead = (id: string, page: number, enabled: boolean) =>
  useQuery({
    queryKey: ["notices", "unread", id, page],
    queryFn: () => service.listNotYetRead(id, page, 10),
    enabled,
    staleTime: 0,
  });
export const useHistory = (id: string, enabled: boolean) =>
  useQuery({
    queryKey: ["notices", "history", id],
    queryFn: () => service.getHistory(id),
    enabled,
    staleTime: 0,
  });
export const useTemplates = () =>
  useQuery({
    queryKey: ["notices", "templates"],
    queryFn: service.getTemplates,
  });
export const useSectionOptions = () =>
  useQuery({
    queryKey: ["notices", "sections"],
    queryFn: service.getSectionOptions,
    staleTime: Infinity,
  });

/** The reach of an audience, asked for a moment after the last change. The list uses the same function. */
export function useReach(audience: Audience) {
  const key = JSON.stringify(audience);
  const [debounced, setDebounced] = useState(key);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(key), 300);
    return () => clearTimeout(timer);
  }, [key]);
  const q = useQuery({
    queryKey: ["notices", "reach", debounced],
    queryFn: () => service.estimateReach(JSON.parse(debounced) as Audience),
    enabled: audience.groups.length > 0,
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });
  return { ...q, settling: debounced !== key };
}
export const useClock = () =>
  useQuery({
    queryKey: ["notices", "clock"],
    queryFn: service.getLetterhead,
    staleTime: 60_000,
  });
