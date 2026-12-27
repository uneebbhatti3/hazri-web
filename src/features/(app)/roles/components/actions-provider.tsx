"use client";

import { CircleCheck } from "lucide-react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Card } from "@/components/ui/card";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { AccountRow } from "@/lib/mock/roles-shared";

export type InvitationMessageInfo = {
  name: string;
  link: string;
  expiresAt: string;
};

export type Permissions = { manageRoles: boolean; manageUsers: boolean };
type NamedRole = { id: string; name: string };

type Local =
  | { type: "create" }
  | { type: "change"; account: AccountRow }
  | { type: "deactivate"; account: AccountRow }
  | { type: "reactivate"; account: AccountRow }
  | { type: "delete"; role: NamedRole }
  | { type: "reset"; role: NamedRole }
  | { type: "message"; message: InvitationMessageInfo };

// Each sheet and dialog is its own chunk. Hovering or focusing a trigger loads it ahead of the click.
const loaders = {
  role: () => import("./dialogs/role-sheet"),
  create: () => import("./dialogs/create-role-dialog"),
  invite: () => import("./dialogs/invite-dialog"),
  change: () => import("./dialogs/change-role-dialog"),
  confirm: () => import("./dialogs/confirm-dialogs"),
};
const RoleSheet = dynamic(() => loaders.role().then((m) => m.RoleSheet));
const CreateRoleDialog = dynamic(() =>
  loaders.create().then((m) => m.CreateRoleDialog),
);
const InviteDialog = dynamic(() =>
  loaders.invite().then((m) => m.InviteDialog),
);
const ChangeRoleDialog = dynamic(() =>
  loaders.change().then((m) => m.ChangeRoleDialog),
);
const InvitationMessage = dynamic(() =>
  loaders.invite().then((m) => m.InvitationMessageDialog),
);
const DeactivateDialog = dynamic(() =>
  loaders.confirm().then((m) => m.DeactivateDialog),
);
const ReactivateDialog = dynamic(() =>
  loaders.confirm().then((m) => m.ReactivateDialog),
);
const DeleteRoleDialog = dynamic(() =>
  loaders.confirm().then((m) => m.DeleteRoleDialog),
);
const ResetRoleDialog = dynamic(() =>
  loaders.confirm().then((m) => m.ResetRoleDialog),
);

type Ctx = {
  permissions: Permissions;
  openRole: (id: string, permission?: string) => void;
  openCreate: () => void;
  openInvite: (staffId?: string) => void;
  openChange: (account: AccountRow) => void;
  openDeactivate: (account: AccountRow) => void;
  openReactivate: (account: AccountRow) => void;
  openDelete: (role: NamedRole) => void;
  openReset: (role: NamedRole) => void;
  openMessage: (message: InvitationMessageInfo) => void;
  preload: (name: keyof typeof loaders) => void;
  announce: (message: string) => void;
};
const ActionsContext = createContext<Ctx | null>(null);

export function useRolesActions() {
  const ctx = useContext(ActionsContext);
  if (!ctx) throw new Error("useRolesActions needs RolesActionsProvider");
  return ctx;
}

/** Holds the open sheet or dialog and the saved message. The role sheet and the invite dialog live in the URL. */
export function RolesActionsProvider({
  permissions,
  children,
}: {
  permissions: Permissions;
  children: React.ReactNode;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [local, setLocal] = useState<Local | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  const go = useCallback(
    (patch: Record<string, string | null>) => {
      returnTo.current = document.activeElement as HTMLElement | null;
      const q = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v === null) q.delete(k);
        else q.set(k, v);
      }
      const text = q.toString();
      router.replace(text ? `${pathname}?${text}` : pathname, {
        scroll: false,
      });
    },
    [params, pathname, router],
  );
  const closeUrl = useCallback(
    () =>
      go({
        role: null,
        perm: null,
        invite: null,
        // ?staff= also filters the people view; only the invite dialog owns it.
        ...(params.get("invite") ? { staff: null } : {}),
      }),
    [go, params],
  );
  const closeLocal = useCallback(() => setLocal(null), []);

  const preload = useCallback(
    (name: keyof typeof loaders) => void loaders[name](),
    [],
  );
  const announce = useCallback((m: string) => setMessage(m), []);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  const open = useCallback((next: Local) => {
    returnTo.current = document.activeElement as HTMLElement | null;
    setLocal(next);
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      permissions,
      openRole: (id, permission) =>
        go({ role: id, perm: permission ?? null, invite: null, staff: null }),
      openCreate: () => open({ type: "create" }),
      openInvite: (staffId) =>
        go({ invite: "1", staff: staffId ?? null, role: null, perm: null }),
      openChange: (account) => open({ type: "change", account }),
      openDeactivate: (account) => open({ type: "deactivate", account }),
      openReactivate: (account) => open({ type: "reactivate", account }),
      openDelete: (role) => open({ type: "delete", role }),
      openReset: (role) => open({ type: "reset", role }),
      openMessage: (message) => open({ type: "message", message }),
      preload,
      announce,
    }),
    [permissions, go, open, preload, announce],
  );

  const finalFocus = () => returnTo.current;
  const role = params.get("role");
  return (
    <ActionsContext.Provider value={value}>
      {children}
      {role ? (
        <RoleSheet
          id={role}
          permission={params.get("perm")}
          onClose={closeUrl}
          finalFocus={finalFocus}
        />
      ) : null}
      {params.get("invite") === "1" && permissions.manageUsers ? (
        <InviteDialog
          staffId={params.get("staff") ?? ""}
          onClose={closeUrl}
          finalFocus={finalFocus}
        />
      ) : null}
      {local?.type === "message" ? (
        <InvitationMessage
          info={local.message}
          onClose={closeLocal}
          finalFocus={finalFocus}
        />
      ) : null}
      {local?.type === "create" && permissions.manageRoles ? (
        <CreateRoleDialog onClose={closeLocal} finalFocus={finalFocus} />
      ) : null}
      {local?.type === "change" && permissions.manageUsers ? (
        <ChangeRoleDialog
          account={local.account}
          onClose={closeLocal}
          finalFocus={finalFocus}
        />
      ) : null}
      {local?.type === "deactivate" && permissions.manageUsers ? (
        <DeactivateDialog
          account={local.account}
          onClose={closeLocal}
          finalFocus={finalFocus}
        />
      ) : null}
      {local?.type === "reactivate" && permissions.manageUsers ? (
        <ReactivateDialog
          account={local.account}
          onClose={closeLocal}
          finalFocus={finalFocus}
        />
      ) : null}
      {local?.type === "delete" && permissions.manageRoles ? (
        <DeleteRoleDialog
          role={local.role}
          onClose={closeLocal}
          finalFocus={finalFocus}
        />
      ) : null}
      {local?.type === "reset" && permissions.manageRoles ? (
        <ResetRoleDialog
          role={local.role}
          onClose={closeLocal}
          finalFocus={finalFocus}
        />
      ) : null}
      <div
        role="status"
        aria-live="polite"
        className="fixed end-4 bottom-4 z-50 print:hidden"
      >
        {message ? (
          <Card
            size="sm"
            className="flex-row items-center gap-2 px-4 shadow-md"
          >
            <CircleCheck aria-hidden="true" className="text-success size-4" />
            <span className="text-sm font-medium">{message}</span>
          </Card>
        ) : null}
      </div>
    </ActionsContext.Provider>
  );
}
