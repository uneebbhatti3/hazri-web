"use client";

import {
  Copy,
  Ellipsis,
  Eye,
  MessageCircle,
  Pencil,
  Printer,
  Send,
  Trash2,
  Undo2,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Status } from "@/lib/mock/notices-shared";

import { useNoticeActions } from "./actions-provider";
import { useDuplicateNotice } from "../hooks/use-notices";
import { useNoticeTools } from "./use-tools";

/** Every action a notice offers, in one menu: the table row and the detail sheet share it. */
export function NoticeMenu({
  id,
  title,
  status,
  hasRef,
  showView = true,
}: {
  id: string;
  title: string;
  status: Status;
  hasRef: boolean;
  showView?: boolean;
}) {
  const t = useTranslations("Notices.actions");
  const a = useNoticeActions();
  const tools = useNoticeTools();
  const duplicate = useDuplicateNotice();
  const p = a.permissions;
  const editable =
    status === "draft" || status === "scheduled" || status === "published";
  const live = status === "published" || status === "expired";
  const out =
    status === "published" || status === "expired" || status === "archived";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("menu", { title })}
          />
        }
      >
        <Ellipsis aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          {showView ? (
            <DropdownMenuItem onClick={() => a.open(id)}>
              <Eye aria-hidden="true" />
              {t("view")}
            </DropdownMenuItem>
          ) : null}
          {p.update && editable ? (
            <DropdownMenuItem onClick={() => a.openEdit(id)}>
              <Pencil aria-hidden="true" />
              {t("edit")}
            </DropdownMenuItem>
          ) : null}
          {p.publish && (status === "draft" || status === "scheduled") ? (
            <DropdownMenuItem
              onClick={() => a.confirm({ type: "publish", id, title })}
            >
              <Send aria-hidden="true" />
              {t("publishNow")}
            </DropdownMenuItem>
          ) : null}
          {p.create ? (
            <DropdownMenuItem
              onClick={async () => {
                const r = await duplicate.mutateAsync(id);
                if (r.ok) a.announce(t("duplicated"));
              }}
            >
              <Copy aria-hidden="true" />
              {t("duplicate")}
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuGroup>
        {hasRef || out ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>{t("print")}</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => void tools.print(id, "en")}>
                <Printer aria-hidden="true" />
                {t("printEn")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => void tools.print(id, "ur")}>
                <Printer aria-hidden="true" />
                {t("printUr")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => void tools.print(id, "both")}>
                <Printer aria-hidden="true" />
                {t("printBoth")}
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuGroup>
              <DropdownMenuLabel>{t("share")}</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={async () => {
                  if (await tools.copy(id)) a.announce(t("copied"));
                }}
              >
                <Copy aria-hidden="true" />
                {t("copyText")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => void tools.whatsapp(id)}>
                <MessageCircle aria-hidden="true" />
                {t("whatsapp")}
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </>
        ) : null}
        {(p.publish && live) || (p.delete && status === "draft" && !hasRef) ? (
          <>
            <DropdownMenuSeparator />
            {p.publish && live ? (
              <DropdownMenuItem
                onClick={() => a.confirm({ type: "unpublish", id, title })}
              >
                <Undo2 aria-hidden="true" />
                {t("unpublish")}
              </DropdownMenuItem>
            ) : null}
            {p.delete && status === "draft" && !hasRef ? (
              <DropdownMenuItem
                variant="destructive"
                onClick={() => a.confirm({ type: "delete", id, title })}
              >
                <Trash2 aria-hidden="true" />
                {t("delete")}
              </DropdownMenuItem>
            ) : null}
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
