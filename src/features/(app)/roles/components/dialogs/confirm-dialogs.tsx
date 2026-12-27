"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { AccountRow } from "@/lib/mock/roles-shared";

import {
  useDeactivateAccount,
  useDeleteRole,
  useReactivateAccount,
  useResetRole,
} from "../../hooks/use-roles";
import { useRolesActions } from "../actions-provider";

import { ResultError, type DialogProps } from "./dialog-parts";

type Run = (
  id: string,
) => Promise<{ ok: boolean; error?: string; detail?: string }>;

/** The shared shape of the four confirmations: a stated effect, a cancel and a confirm. */
function Confirm({
  title,
  description,
  confirm,
  pending,
  blocked,
  error,
  onRun,
  onClose,
  finalFocus,
}: DialogProps & {
  title: string;
  description: string;
  confirm: string;
  pending: boolean;
  /** A reason the action cannot go ahead, shown in place of the confirm button. */
  blocked?: string | null;
  error: { code: string; detail?: string } | null;
  onRun: () => void;
}) {
  const t = useTranslations("Roles.dialog");
  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent finalFocus={finalFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>
            {blocked ?? description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error ? (
          <ResultError error={error.code} detail={error.detail} />
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
          {blocked ? null : (
            <Button onClick={onRun} disabled={pending}>
              {pending ? (
                <>
                  <Spinner aria-hidden="true" />
                  {t("saving")}
                </>
              ) : (
                confirm
              )}
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function useConfirm(run: Run, onDone: () => void, message: string) {
  const { announce } = useRolesActions();
  const [error, setError] = useState<{ code: string; detail?: string } | null>(
    null,
  );
  return {
    error,
    go: async (id: string) => {
      setError(null);
      const r = await run(id);
      if (r.ok) {
        announce(message);
        onDone();
      } else setError({ code: r.error ?? "invalid", detail: r.detail });
    },
  };
}

export function DeactivateDialog({
  account,
  onClose,
  finalFocus,
}: DialogProps & { account: AccountRow }) {
  const t = useTranslations("Roles.deactivate");
  const m = useDeactivateAccount();
  const c = useConfirm(
    m.mutateAsync,
    onClose,
    t("saved", { name: account.name }),
  );
  return (
    <Confirm
      title={t("title", { name: account.name })}
      description={t("description")}
      confirm={t("confirm")}
      pending={m.isPending}
      error={c.error}
      onRun={() => c.go(account.id)}
      onClose={onClose}
      finalFocus={finalFocus}
    />
  );
}

export function ReactivateDialog({
  account,
  onClose,
  finalFocus,
}: DialogProps & { account: AccountRow }) {
  const t = useTranslations("Roles.reactivate");
  const m = useReactivateAccount();
  const c = useConfirm(
    m.mutateAsync,
    onClose,
    t("saved", { name: account.name }),
  );
  return (
    <Confirm
      title={t("title", { name: account.name })}
      description={t("description")}
      confirm={t("confirm")}
      pending={m.isPending}
      error={c.error}
      onRun={() => c.go(account.id)}
      onClose={onClose}
      finalFocus={finalFocus}
    />
  );
}

export function DeleteRoleDialog({
  role,
  onClose,
  finalFocus,
}: DialogProps & { role: { id: string; name: string } }) {
  const t = useTranslations("Roles.delete");
  const m = useDeleteRole();
  const c = useConfirm(m.mutateAsync, onClose, t("saved", { name: role.name }));
  return (
    <Confirm
      title={t("title", { name: role.name })}
      description={t("description")}
      confirm={t("confirm")}
      pending={m.isPending}
      error={c.error}
      onRun={() => c.go(role.id)}
      onClose={onClose}
      finalFocus={finalFocus}
    />
  );
}

export function ResetRoleDialog({
  role,
  onClose,
  finalFocus,
}: DialogProps & { role: { id: string; name: string } }) {
  const t = useTranslations("Roles.reset");
  const m = useResetRole();
  const c = useConfirm(m.mutateAsync, onClose, t("saved", { name: role.name }));
  return (
    <Confirm
      title={t("title", { name: role.name })}
      description={t("description")}
      confirm={t("confirm")}
      pending={m.isPending}
      error={c.error}
      onRun={() => c.go(role.id)}
      onClose={onClose}
      finalFocus={finalFocus}
    />
  );
}
