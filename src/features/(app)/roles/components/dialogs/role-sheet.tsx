"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { Info, Search, TriangleAlert } from "lucide-react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  MODULES,
  REGISTRY,
  effectiveAccess,
  messageKey,
  withRequired,
  withoutDependents,
  type PermissionEntry,
  type Permission,
  type RoleDetail,
} from "@/lib/mock/roles-shared";

import {
  useDuplicateRole,
  useRoleDetail,
  useSaveRolePermissions,
  useUpdateRole,
} from "../../hooks/use-roles";
import { useRolesActions } from "../actions-provider";
import { SheetSkeleton } from "../skeleton/skeletons";

import { ResultError, type DialogProps } from "./dialog-parts";

const loadReview = () => import("./review-dialog");
const ReviewDialog = dynamic(() => loadReview().then((m) => m.ReviewDialog));

type Note = { kind: "also" | "removed"; keys: Permission[] };

type RowProps = {
  entry: PermissionEntry;
  checked: boolean;
  disabled: boolean;
  reason: string | null;
  highlight: boolean;
  note: Note | null;
  onToggle: (key: Permission, on: boolean) => void;
};

/** One permission. Memoized, so a toggle re-renders its own row and not the whole list. */
const PermissionRow = memo(function PermissionRow({
  entry,
  checked,
  disabled,
  reason,
  highlight,
  note,
  onToggle,
}: RowProps) {
  const tp = useTranslations("Roles.permissions");
  const t = useTranslations("Roles.sheet");
  const mk = messageKey(entry.key);
  const id = `perm-${mk}`;
  return (
    <li
      id={id}
      className={`grid gap-1 rounded-lg p-3 ${highlight ? "ring-primary ring-2" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="grid gap-0.5">
          <span
            id={`${id}-label`}
            className="flex flex-wrap items-center gap-2 text-sm font-medium"
          >
            {tp(`${mk}.label` as never)}
            {entry.sensitive ? (
              <Badge variant="outline">{tp("sensitive")}</Badge>
            ) : null}
          </span>
          <span className="text-muted-foreground text-xs">
            {tp(`${mk}.description` as never)}
          </span>
          <span className="text-muted-foreground text-xs">{entry.key}</span>
        </div>
        <Switch
          checked={checked}
          disabled={disabled}
          aria-labelledby={`${id}-label`}
          onCheckedChange={(on) => onToggle(entry.key, on)}
        />
      </div>
      {reason ? (
        <p className="text-muted-foreground text-xs">{reason}</p>
      ) : null}
      {note ? (
        <p className="text-xs" role="status">
          {t(note.kind === "also" ? "alsoAllows" : "alsoRemoves", {
            names: note.keys
              .map((k) => tp(`${messageKey(k)}.label` as never))
              .join(", "),
          })}
        </p>
      ) : null}
    </li>
  );
});

function Editor({
  detail,
  permission,
  onClose,
  finalFocus,
}: DialogProps & { detail: RoleDetail; permission: string | null }) {
  const t = useTranslations("Roles.sheet");
  const tr = useTranslations("Roles.roles");
  const tp = useTranslations("Roles.permissions");
  const tn = useTranslations("AppNav");
  const a = useRolesActions();
  const side = useDirection() === "rtl" ? "left" : "right";
  const { role } = detail;
  const save = useSaveRolePermissions(role.id);
  const rename = useUpdateRole(role.id);
  const duplicate = useDuplicateRole();

  const baseline = useMemo(
    () => new Set<string>(detail.granted),
    [detail.granted],
  );
  const [draft, setDraft] = useState<Set<string>>(baseline);
  const [history, setHistory] = useState<Set<string>[]>([]);
  const [notes, setNotes] = useState<Map<string, Note>>(new Map());
  const [q, setQ] = useState("");
  const [enabledOnly, setEnabledOnly] = useState(false);
  const [sensitiveOnly, setSensitiveOnly] = useState(false);
  const [review, setReview] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [error, setError] = useState<{ code: string; detail?: string } | null>(
    null,
  );
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(role.name);
  const [description, setDescription] = useState(role.description);
  const draftRef = useRef(draft);
  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  const editable = !role.locked && a.permissions.manageRoles;
  const lockReason =
    role.id === "owner"
      ? t("ownerLocked")
      : role.locked
        ? t("scopeLocked")
        : !a.permissions.manageRoles
          ? t("viewOnly")
          : null;

  const added = REGISTRY.filter(
    (e) => draft.has(e.key) && !baseline.has(e.key),
  ).map((e) => e.key);
  const removed = REGISTRY.filter(
    (e) => !draft.has(e.key) && baseline.has(e.key),
  ).map((e) => e.key);
  const dirty = added.length + removed.length > 0;

  const apply = useCallback((next: Set<string>, note?: [string, Note]) => {
    setHistory((h) => [...h, draftRef.current]);
    setDraft(next);
    setNotes(note ? new Map([note]) : new Map());
  }, []);

  const toggle = useCallback(
    (key: Permission, on: boolean) => {
      if (on) {
        const { next, also } = withRequired(draftRef.current, key);
        apply(
          next,
          also.length ? [key, { kind: "also", keys: also }] : undefined,
        );
      } else {
        const { next, also } = withoutDependents(draftRef.current, key);
        apply(
          next,
          also.length ? [key, { kind: "removed", keys: also }] : undefined,
        );
      }
    },
    [apply],
  );
  const grantAll = (mod: string) => {
    let next = new Set(draftRef.current);
    for (const e of REGISTRY)
      if (e.module === mod && !e.reserved)
        next = withRequired(next, e.key).next;
    apply(next);
  };
  const clear = (mod: string) => {
    let next = new Set(draftRef.current);
    for (const e of REGISTRY)
      if (e.module === mod) next = withoutDependents(next, e.key).next;
    apply(next);
  };
  const undo = () => {
    const prev = history[history.length - 1];
    if (!prev) return;
    setHistory((h) => h.slice(0, -1));
    setDraft(prev);
    setNotes(new Map());
  };
  const discard = () => {
    setDraft(baseline);
    setHistory([]);
    setNotes(new Map());
    setError(null);
  };

  useEffect(() => {
    if (!permission) return;
    document
      .getElementById(`perm-${messageKey(permission)}`)
      ?.scrollIntoView({ block: "center" });
  }, [permission]);

  const request = (open: boolean) => {
    if (open) return;
    if (dirty) setConfirmClose(true);
    else onClose();
  };

  const run = async (confirm: boolean) => {
    setError(null);
    const r = await save.mutateAsync({ permissions: [...draft], confirm });
    if (r.ok) {
      a.announce(t("saved", { name: role.name }));
      onClose();
    } else {
      setError({ code: r.error, detail: r.detail });
      setReview(true);
    }
  };
  const hasSensitiveAdded = added.some(
    (k) => REGISTRY.find((e) => e.key === k)?.sensitive,
  );

  const needle = q.trim().toLowerCase();
  const visible = (e: PermissionEntry) =>
    (!enabledOnly || draft.has(e.key)) &&
    (!sensitiveOnly || e.sensitive) &&
    (!needle ||
      tp(`${messageKey(e.key)}.label` as never)
        .toLowerCase()
        .includes(needle) ||
      e.key.includes(needle));
  const access = useMemo(() => effectiveAccess(draft), [draft]);
  const grantedCount = draft.size;
  const roleName =
    role.kind === "system" ? tr(`systemNames.${role.id}` as never) : role.name;
  const roleDescription =
    role.kind === "system"
      ? tr(`systemDescriptions.${role.id}` as never)
      : role.description;
  const reservedReason = t("reserved");

  return (
    <>
      <Sheet open onOpenChange={request}>
        <SheetContent
          side={side}
          finalFocus={finalFocus}
          className="w-full gap-0 overflow-y-auto data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-2xl data-[side=right]:sm:max-w-2xl"
        >
          <SheetHeader>
            <SheetTitle className="flex flex-wrap items-center gap-2">
              {roleName}
              <Badge variant={role.kind === "system" ? "secondary" : "outline"}>
                {tr(role.kind)}
              </Badge>
              {detail.modified ? (
                <Badge variant="outline">{tr("modified")}</Badge>
              ) : null}
            </SheetTitle>
            <SheetDescription>{roleDescription}</SheetDescription>
            <p className="text-muted-foreground text-sm">
              {tr(`scope.${role.scope}`)} ·{" "}
              {tr("people", { count: detail.people })}
            </p>
            {role.kind === "custom" ? (
              <p className="text-muted-foreground flex items-start gap-1 text-xs">
                <Info aria-hidden="true" className="mt-0.5 size-3 shrink-0" />
                {t("customScope")}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2 pt-1">
              {role.kind === "custom" && a.permissions.manageRoles ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditing((v) => !v)}
                >
                  {t("rename")}
                </Button>
              ) : null}
              {a.permissions.manageRoles ? (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={duplicate.isPending}
                  onClick={async () => {
                    const r = await duplicate.mutateAsync(role.id);
                    if (r.ok) {
                      a.announce(tr("duplicated"));
                      a.openRole(r.id);
                    }
                  }}
                >
                  {tr("duplicate")}
                </Button>
              ) : null}
              {role.kind === "system" && editable && detail.modified ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => a.openReset({ id: role.id, name: roleName })}
                >
                  {t("reset")}
                </Button>
              ) : null}
              {role.kind === "custom" && a.permissions.manageRoles ? (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={detail.people > 0}
                  onClick={() => a.openDelete({ id: role.id, name: role.name })}
                >
                  {tr("delete")}
                </Button>
              ) : null}
            </div>
            {role.kind === "custom" && detail.people > 0 ? (
              <p className="text-muted-foreground text-xs">
                {tr("deleteBlocked", { count: detail.people })}
              </p>
            ) : null}
            {editing ? (
              <form
                className="grid gap-2 pt-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const r = await rename.mutateAsync({ name, description });
                  if (r.ok) {
                    a.announce(t("renamed"));
                    setEditing(false);
                  } else setError({ code: r.error });
                }}
              >
                <Field>
                  <FieldLabel htmlFor="rename-name">{t("name")}</FieldLabel>
                  <Input
                    id="rename-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="rename-description">
                    {t("descriptionLabel")}
                  </FieldLabel>
                  <Textarea
                    id="rename-description"
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </Field>
                <div className="flex gap-2">
                  <Button type="submit" size="sm" disabled={rename.isPending}>
                    {t("saveName")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setEditing(false)}
                  >
                    {t("cancel")}
                  </Button>
                </div>
              </form>
            ) : null}
          </SheetHeader>

          <div className="grid gap-4 px-4 pb-4">
            {lockReason ? (
              <p
                role="status"
                className="bg-muted flex items-start gap-2 rounded-lg p-3 text-sm"
              >
                <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                {lockReason}
              </p>
            ) : null}

            <section
              aria-labelledby="effective-title"
              className="grid gap-2 rounded-xl border p-3"
            >
              <h3 id="effective-title" className="text-sm font-medium">
                {t("effectiveTitle")}
              </h3>
              <ul className="flex flex-wrap gap-1.5">
                {access.map((p) => (
                  <li key={p.href}>
                    <Badge variant={p.allowed ? "secondary" : "outline"}>
                      {tn(p.label as never)}
                      <span className="sr-only">
                        : {p.allowed ? t("canOpen") : t("cannotOpen")}
                      </span>
                      <span aria-hidden="true">{p.allowed ? " ✓" : " –"}</span>
                    </Badge>
                  </li>
                ))}
              </ul>
              <p className="text-muted-foreground text-xs">
                {tr(`scope.${role.scope}`)}.{" "}
                {t("granted", {
                  granted: grantedCount,
                  total: REGISTRY.length,
                })}
              </p>
            </section>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative min-w-48 flex-1">
                <Search
                  aria-hidden="true"
                  className="text-muted-foreground pointer-events-none absolute start-2.5 top-2.5 size-4"
                />
                <Input
                  type="search"
                  aria-label={t("search")}
                  placeholder={t("search")}
                  className="ps-8"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>
              <Field orientation="horizontal" className="w-auto">
                <Checkbox
                  id="sheet-enabled"
                  checked={enabledOnly}
                  onCheckedChange={(c) => setEnabledOnly(c === true)}
                />
                <FieldLabel htmlFor="sheet-enabled">
                  {t("enabledOnly")}
                </FieldLabel>
              </Field>
              <Field orientation="horizontal" className="w-auto">
                <Checkbox
                  id="sheet-sensitive"
                  checked={sensitiveOnly}
                  onCheckedChange={(c) => setSensitiveOnly(c === true)}
                />
                <FieldLabel htmlFor="sheet-sensitive">
                  {t("sensitiveOnly")}
                </FieldLabel>
              </Field>
            </div>

            {MODULES.map((mod) => {
              const entries = REGISTRY.filter((e) => e.module === mod);
              const shown = entries.filter(visible);
              if (shown.length === 0) return null;
              const on = entries.filter((e) => draft.has(e.key)).length;
              return (
                <section
                  key={mod}
                  aria-labelledby={`mod-${mod}`}
                  className="grid gap-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 id={`mod-${mod}`} className="text-sm font-semibold">
                      {tp(`modules.${mod}` as never)}{" "}
                      <span className="text-muted-foreground font-normal tabular-nums">
                        {t("moduleCount", { on, total: entries.length })}
                      </span>
                    </h3>
                    {editable ? (
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => grantAll(mod)}
                        >
                          {t("grantAll")}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => clear(mod)}
                        >
                          {t("clear")}
                        </Button>
                      </div>
                    ) : null}
                  </div>
                  <ul className="divide-y rounded-xl border">
                    {shown.map((e) => (
                      <PermissionRow
                        key={e.key}
                        entry={e}
                        checked={draft.has(e.key)}
                        disabled={!editable || e.reserved}
                        reason={e.reserved ? reservedReason : null}
                        highlight={permission === e.key}
                        note={notes.get(e.key) ?? null}
                        onToggle={toggle}
                      />
                    ))}
                  </ul>
                </section>
              );
            })}
            {REGISTRY.every((e) => !visible(e)) ? (
              <p className="text-muted-foreground py-6 text-center text-sm">
                {t("noMatches")}
              </p>
            ) : null}
            {error && !review ? (
              <ResultError error={error.code} detail={error.detail} />
            ) : null}
          </div>

          {dirty ? (
            <div
              role="region"
              aria-label={t("pendingTitle")}
              className="bg-background sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t p-3"
            >
              <p className="text-sm" aria-live="polite">
                {t("pending", { added: added.length, removed: removed.length })}
                {hasSensitiveAdded ? (
                  <span className="text-warning ms-2 inline-flex items-center gap-1 text-xs">
                    <TriangleAlert aria-hidden="true" className="size-3" />
                    {t("sensitiveNote")}
                  </span>
                ) : null}
              </p>
              <div className="flex flex-wrap gap-2">
                {history.length > 0 ? (
                  <Button variant="ghost" size="sm" onClick={undo}>
                    {t("undo")}
                  </Button>
                ) : null}
                <Button variant="outline" size="sm" onClick={discard}>
                  {t("discard")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onPointerEnter={() => void loadReview()}
                  onFocus={() => void loadReview()}
                  onClick={() => setReview(true)}
                >
                  {t("review")}
                </Button>
                <Button
                  size="sm"
                  disabled={save.isPending}
                  onClick={() =>
                    hasSensitiveAdded ? setReview(true) : void run(false)
                  }
                >
                  {t("save")}
                </Button>
              </div>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
      {review ? (
        <ReviewDialog
          added={added}
          removed={removed}
          pending={save.isPending}
          error={error}
          onConfirm={(c) => void run(c)}
          onClose={() => {
            setReview(false);
            setError(null);
          }}
          finalFocus={() => null}
        />
      ) : null}
      <AlertDialog open={confirmClose} onOpenChange={setConfirmClose}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("unsavedTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("unsavedDescription", {
                count: added.length + removed.length,
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("keepEditing")}</AlertDialogCancel>
            <AlertDialogAction onClick={onClose}>
              {t("discardClose")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function RoleSheet({
  id,
  permission,
  onClose,
  finalFocus,
}: DialogProps & { id: string; permission: string | null }) {
  const t = useTranslations("Roles.sheet");
  const side = useDirection() === "rtl" ? "left" : "right";
  const q = useRoleDetail(id);
  if (q.data) {
    // A new draft for each role and each saved version.
    return (
      <Editor
        key={`${id}-${q.data.granted.join(",")}-${q.data.role.name}`}
        detail={q.data}
        permission={permission}
        onClose={onClose}
        finalFocus={finalFocus}
      />
    );
  }
  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={side}
        finalFocus={finalFocus}
        className="w-full data-[side=left]:sm:max-w-2xl data-[side=right]:sm:max-w-2xl"
      >
        <SheetHeader>
          <SheetTitle>{t("loadingTitle")}</SheetTitle>
          <SheetDescription>
            {q.isPending ? t("loading") : t("notFound")}
          </SheetDescription>
        </SheetHeader>
        {q.isPending ? <SheetSkeleton /> : null}
      </SheetContent>
    </Sheet>
  );
}
