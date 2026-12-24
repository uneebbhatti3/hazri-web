"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { ArrowDown, ArrowUp, Plus, Trash2, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

import { SchoolLockup } from "@/components/(app)/school-lockup";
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
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  BOARDS,
  GENDER_MIX,
  LEVELS,
  MAX_TERMS,
  MEDIA,
  PROVINCES,
  SCHOOL_TYPES,
  TITLES,
  checkLogo,
  checkTerms,
  validateSection,
  type Academic,
  type Bank,
  type Contact,
  type Errors,
  type Identity,
  type Leadership,
  type Registration,
  type SectionData,
  type SectionId,
} from "@/lib/mock/school-profile-shared";

import { useSaveSection, useSection } from "../../hooks/use-school";
import { errorKey } from "../../lib/params";
import { useAnnounce } from "../actions-provider";

import { Lines, Pick, Txt } from "./fields";

type Common = {
  onClose: () => void;
  finalFocus: () => HTMLElement | null;
  currentYear: number;
};
type FormProps<S extends SectionId> = {
  initial: SectionData[S];
  errors: Errors;
  change: (next: SectionData[S]) => void;
};

const SHEETS: SectionId[] = ["identity", "contact", "academic"];
const NEEDS_CONFIRM: SectionId[] = ["registration", "bank"];

/** The form for one section: a sheet for the long ones, a dialog for the short ones. */
export function EditForms({
  section,
  onClose,
  finalFocus,
  currentYear,
}: { section: SectionId } & Common) {
  const t = useTranslations("School");
  const side = useDirection() === "rtl" ? "left" : "right";
  const q = useSection(section);
  const dirty = useRef(false);
  const [asking, setAsking] = useState(false);
  const sheet = SHEETS.includes(section);
  const request = (open: boolean) => {
    if (open) return;
    if (dirty.current) setAsking(true);
    else onClose();
  };
  const body = q.isPending ? (
    <div className="grid gap-3 p-4" aria-busy="true">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
    </div>
  ) : !q.data ? (
    <p role="alert" className="p-4 text-sm">
      {t("errors.forbidden")}
    </p>
  ) : (
    <Form
      section={section}
      initial={q.data}
      currentYear={currentYear}
      dirtyRef={dirty}
      onClose={onClose}
      onCancel={() => request(false)}
    />
  );
  const title = t(`edit_${section}.title` as never);
  const description = t(`edit_${section}.description` as never);
  return (
    <>
      {sheet ? (
        <Sheet open onOpenChange={request}>
          <SheetContent
            side={side}
            finalFocus={finalFocus}
            className="w-full gap-0 overflow-y-auto data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-xl data-[side=right]:sm:max-w-xl"
          >
            <SheetHeader>
              <SheetTitle>{title}</SheetTitle>
              <SheetDescription>{description}</SheetDescription>
            </SheetHeader>
            {body}
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open onOpenChange={request}>
          <DialogContent finalFocus={finalFocus}>
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
              <DialogDescription>{description}</DialogDescription>
            </DialogHeader>
            {body}
          </DialogContent>
        </Dialog>
      )}
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("unsaved.title")}</AlertDialogTitle>
            <AlertDialogDescription>{t("unsaved.body")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("unsaved.keep")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                dirty.current = false;
                onClose();
              }}
            >
              {t("unsaved.discard")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function Form({
  section,
  initial,
  currentYear,
  dirtyRef,
  onClose,
  onCancel,
}: {
  section: SectionId;
  initial: SectionData[SectionId];
  currentYear: number;
  dirtyRef: React.RefObject<boolean>;
  onClose: () => void;
  onCancel: () => void;
}) {
  const t = useTranslations("School");
  const announce = useAnnounce();
  const save = useSaveSection(section);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [root, setRoot] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const start = useRef(JSON.stringify(initial));
  const needsConfirm = NEEDS_CONFIRM.includes(section);

  const change = (next: SectionData[SectionId]) => {
    dirtyRef.current = JSON.stringify(next) !== start.current;
    setValues(next);
    setErrors({});
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRoot(null);
    if (needsConfirm && !confirmed) {
      setRoot("confirmNeeded");
      return;
    }
    const checked = validateSection(section, values as never, { currentYear });
    if (!checked.ok) {
      setErrors(checked.errors);
      return;
    }
    const r = await save.mutateAsync({
      input: checked.value,
      confirm: confirmed,
    });
    if (r.ok) {
      dirtyRef.current = false;
      announce(t("saved", { section: t(`sections.${section}` as never) }));
      onClose();
    } else if (r.errors) setErrors(r.errors);
    else setRoot(r.error);
  };
  const props = { initial: values, errors, change } as never;
  return (
    <form noValidate onSubmit={submit} className="grid gap-4 px-4 pb-4">
      <FieldGroup>
        {section === "identity" ? (
          <IdentityForm {...(props as FormProps<"identity">)} />
        ) : section === "contact" ? (
          <ContactForm {...(props as FormProps<"contact">)} />
        ) : section === "leadership" ? (
          <LeadershipForm {...(props as FormProps<"leadership">)} />
        ) : section === "academic" ? (
          <AcademicForm {...(props as FormProps<"academic">)} />
        ) : section === "registration" ? (
          <RegistrationForm {...(props as FormProps<"registration">)} />
        ) : (
          <BankForm {...(props as FormProps<"bank">)} />
        )}
      </FieldGroup>
      {needsConfirm ? (
        <div className="flex items-start gap-2">
          <Checkbox
            id="school-confirm"
            checked={confirmed}
            onCheckedChange={(v) => setConfirmed(v === true)}
          />
          <FieldLabel htmlFor="school-confirm" className="font-normal">
            {t(`confirm_${section as "registration" | "bank"}`)}
          </FieldLabel>
        </div>
      ) : null}
      {root ? (
        <div role="alert">
          <FieldError>{t(`errors.${errorKey(root)}` as never)}</FieldError>
        </div>
      ) : null}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          {t("cancel")}
        </Button>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? (
            <>
              <Spinner aria-hidden="true" />
              {t("saving")}
            </>
          ) : (
            t("save")
          )}
        </Button>
      </div>
    </form>
  );
}

const opts = <T extends string>(
  list: readonly T[],
  label: (v: T) => string,
): { value: T; label: string }[] =>
  list.map((value) => ({ value, label: label(value) }));

function useOptions() {
  const t = useTranslations("School");
  return {
    titles: opts(TITLES, (v) => t(`titles.${v}`)),
    types: opts(SCHOOL_TYPES, (v) => t(`types.${v}`)),
    gender: opts(GENDER_MIX, (v) => t(`gender.${v}`)),
    media: opts(MEDIA, (v) => t(`media.${v}`)),
    provinces: opts(PROVINCES, (v) => t(`provinces.${v}`)),
    boards: opts(BOARDS, (v) => t(`boards.${v}`)),
  };
}

// --- Identity ---------------------------------------------------------------

export function IdentityForm({
  initial: v,
  errors,
  change,
}: FormProps<"identity">) {
  const t = useTranslations("School");
  const o = useOptions();
  const set = <K extends keyof Identity>(k: K, x: Identity[K]) =>
    change({ ...v, [k]: x });
  const [logoError, setLogoError] = useState<string | null>(null);
  const pick = (file: File | undefined) => {
    if (!file) return;
    setLogoError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      const bad = checkLogo(url);
      if (bad) setLogoError(bad);
      else set("logo", url);
    };
    reader.readAsDataURL(file);
  };
  const lockup = {
    name: v.nameEn,
    nameUr: v.nameUr,
    shortName: v.shortName,
    tagline: v.tagline,
    logo: v.logo,
    address: { en: [], ur: [] },
    city: "",
    phone: "",
    email: "",
    website: "",
    signatory: { name: "", title: "principal" as const },
  };
  const logoErr = logoError ?? errors.logo;
  return (
    <>
      <div className="grid gap-2 rounded-lg border p-3">
        <p className="text-muted-foreground text-xs">{t("lockupPreview")}</p>
        <SchoolLockup school={lockup} align="start" />
      </div>
      <div className="grid gap-2">
        <FieldLabel htmlFor="school-logo">{t("fields.logo")}</FieldLabel>
        <input
          id="school-logo"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          aria-invalid={Boolean(logoErr)}
          onChange={(e) => pick(e.target.files?.[0])}
          className="text-sm"
        />
        <p className="text-muted-foreground text-xs">{t("logoHint")}</p>
        {logoErr ? (
          <FieldError>{t(`errors.${errorKey(logoErr)}` as never)}</FieldError>
        ) : null}
        {v.logo ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit"
            onClick={() => set("logo", null)}
          >
            <Trash2 aria-hidden="true" />
            {t("removeLogo")}
          </Button>
        ) : null}
      </div>
      <Txt
        id="s-nameEn"
        label={t("fields.nameEn")}
        value={v.nameEn}
        error={errors.nameEn}
        onChange={(x) => set("nameEn", x)}
      />
      <Txt
        id="s-nameUr"
        label={t("fields.nameUr")}
        dir="rtl"
        value={v.nameUr}
        error={errors.nameUr}
        onChange={(x) => set("nameUr", x)}
      />
      <Txt
        id="s-short"
        label={t("fields.shortName")}
        value={v.shortName}
        error={errors.shortName}
        onChange={(x) => set("shortName", x)}
      />
      <Txt
        id="s-tag"
        label={t("fields.tagline")}
        value={v.tagline}
        error={errors.tagline}
        onChange={(x) => set("tagline", x)}
      />
      <Txt
        id="s-year"
        label={t("fields.establishedYear")}
        inputMode="numeric"
        value={v.establishedYear === null ? "" : String(v.establishedYear)}
        error={errors.establishedYear}
        onChange={(x) =>
          set("establishedYear", x.trim() === "" ? null : Number(x))
        }
      />
      <Pick
        id="s-type"
        label={t("fields.type")}
        value={v.type}
        options={o.types}
        onChange={(x) => set("type", x)}
      />
      <Pick
        id="s-gender"
        label={t("fields.genderMix")}
        value={v.genderMix}
        options={o.gender}
        onChange={(x) => set("genderMix", x)}
      />
      <Pick
        id="s-medium"
        label={t("fields.medium")}
        value={v.medium}
        options={o.media}
        onChange={(x) => set("medium", x)}
      />
    </>
  );
}

// --- Contact ----------------------------------------------------------------

export function ContactForm({
  initial: v,
  errors,
  change,
}: FormProps<"contact">) {
  const t = useTranslations("School");
  const o = useOptions();
  const set = <K extends keyof Contact>(k: K, x: Contact[K]) =>
    change({ ...v, [k]: x });
  return (
    <>
      <Lines
        id="s-addrEn"
        label={t("fields.addressEn")}
        value={v.addressEn}
        error={errors.addressEn}
        onChange={(x) => set("addressEn", x)}
      />
      <Lines
        id="s-addrUr"
        label={t("fields.addressUr")}
        dir="rtl"
        value={v.addressUr}
        onChange={(x) => set("addressUr", x)}
      />
      <Txt
        id="s-area"
        label={t("fields.area")}
        value={v.area}
        onChange={(x) => set("area", x)}
      />
      <Txt
        id="s-city"
        label={t("fields.city")}
        value={v.city}
        error={errors.city}
        onChange={(x) => set("city", x)}
      />
      <Pick
        id="s-prov"
        label={t("fields.province")}
        value={v.province}
        options={o.provinces}
        onChange={(x) => set("province", x)}
      />
      <Txt
        id="s-post"
        label={t("fields.postalCode")}
        inputMode="numeric"
        value={v.postalCode}
        onChange={(x) => set("postalCode", x)}
      />
      <Txt
        id="s-phone"
        label={t("fields.phone")}
        inputMode="tel"
        dir="ltr"
        value={v.phone}
        error={errors.phone}
        onChange={(x) => set("phone", x)}
      />
      <Txt
        id="s-phone2"
        label={t("fields.phone2")}
        inputMode="tel"
        dir="ltr"
        value={v.phone2}
        error={errors.phone2}
        onChange={(x) => set("phone2", x)}
      />
      <Txt
        id="s-wa"
        label={t("fields.whatsapp")}
        inputMode="tel"
        dir="ltr"
        value={v.whatsapp}
        error={errors.whatsapp}
        onChange={(x) => set("whatsapp", x)}
      />
      <Txt
        id="s-email"
        label={t("fields.email")}
        inputMode="email"
        dir="ltr"
        value={v.email}
        error={errors.email}
        onChange={(x) => set("email", x)}
      />
      <Txt
        id="s-web"
        label={t("fields.website")}
        inputMode="url"
        dir="ltr"
        value={v.website}
        error={errors.website}
        onChange={(x) => set("website", x)}
      />
      <Txt
        id="s-hours"
        label={t("fields.officeHours")}
        value={v.officeHours}
        error={errors.officeHours}
        onChange={(x) => set("officeHours", x)}
      />
    </>
  );
}

// --- Leadership -------------------------------------------------------------

function LeadershipForm({
  initial: v,
  errors,
  change,
}: FormProps<"leadership">) {
  const t = useTranslations("School");
  const o = useOptions();
  const set = <K extends keyof Leadership>(k: K, x: Leadership[K]) =>
    change({ ...v, [k]: x });
  return (
    <>
      <Txt
        id="s-owner"
        label={t("fields.owner")}
        value={v.owner}
        error={errors.owner}
        onChange={(x) => set("owner", x)}
      />
      <Txt
        id="s-principal"
        label={t("fields.principal")}
        value={v.principal}
        error={errors.principal}
        onChange={(x) => set("principal", x)}
      />
      <Pick
        id="s-ptitle"
        label={t("fields.principalTitle")}
        value={v.principalTitle}
        options={o.titles}
        onChange={(x) => set("principalTitle", x)}
      />
      <Txt
        id="s-sig"
        label={t("fields.signatoryName")}
        placeholder={v.principal}
        value={v.signatoryName}
        error={errors.signatoryName}
        onChange={(x) => set("signatoryName", x)}
      />
      <Pick
        id="s-stitle"
        label={t("fields.signatoryTitle")}
        value={v.signatoryTitle || "same"}
        options={[{ value: "same", label: t("sameAsPrincipal") }, ...o.titles]}
        onChange={(x) =>
          set(
            "signatoryTitle",
            x === "same" ? "" : (x as Leadership["principalTitle"]),
          )
        }
      />
      <Txt
        id="s-vp"
        label={t("fields.vicePrincipal")}
        value={v.vicePrincipal}
        error={errors.vicePrincipal}
        onChange={(x) => set("vicePrincipal", x)}
      />
      <p className="text-muted-foreground text-sm">{t("signatoryNote")}</p>
    </>
  );
}

// --- Academic ---------------------------------------------------------------

function toggle<T>(list: T[], x: T) {
  return list.includes(x) ? list.filter((y) => y !== x) : [...list, x];
}

export function AcademicForm({
  initial: v,
  errors,
  change,
}: FormProps<"academic">) {
  const t = useTranslations("School");
  const set = <K extends keyof Academic>(k: K, x: Academic[K]) =>
    change({ ...v, [k]: x });
  const numbers = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => {
      const n = from + i;
      return { value: String(n), label: String(n) };
    });
  const months = numbers(1, 12).map((m) => ({
    value: m.value,
    label: t(`months.${m.value}` as never),
  }));
  const live = { ...checkTerms(v.terms, v.startMonth), ...errors };
  const move = (i: number, by: number) => {
    const next = [...v.terms];
    const [x] = next.splice(i, 1);
    next.splice(i + by, 0, x!);
    set("terms", next);
  };
  const patch = (i: number, p: Partial<Academic["terms"][number]>) =>
    set(
      "terms",
      v.terms.map((y, j) => (j === i ? { ...y, ...p } : y)),
    );
  return (
    <>
      <fieldset className="grid gap-2">
        <legend className="text-sm font-medium">{t("fields.levels")}</legend>
        {LEVELS.map((l) => (
          <div key={l} className="flex items-center gap-2">
            <Checkbox
              id={`lvl-${l}`}
              checked={v.levels.includes(l)}
              onCheckedChange={() => set("levels", toggle(v.levels, l))}
            />
            <FieldLabel htmlFor={`lvl-${l}`} className="font-normal">
              {t(`levels.${l}`)}
            </FieldLabel>
          </div>
        ))}
        {errors.levels ? <FieldError>{t("errors.levels")}</FieldError> : null}
      </fieldset>
      <div className="grid grid-cols-2 gap-3">
        <Pick
          id="s-from"
          label={t("fields.classesFrom")}
          value={String(v.classesFrom)}
          options={numbers(1, 12)}
          onChange={(x) => set("classesFrom", Number(x))}
        />
        <Pick
          id="s-to"
          label={t("fields.classesTo")}
          value={String(v.classesTo)}
          options={numbers(1, 12)}
          error={errors.classesTo}
          onChange={(x) => set("classesTo", Number(x))}
        />
      </div>
      <Pick
        id="s-month"
        label={t("fields.startMonth")}
        value={String(v.startMonth)}
        options={months}
        onChange={(x) => set("startMonth", Number(x))}
      />
      <fieldset className="grid gap-3">
        <legend className="text-sm font-medium">{t("fields.terms")}</legend>
        {v.terms.map((term, i) => (
          <div key={term.id} className="grid gap-2 rounded-lg border p-3">
            <Txt
              id={`t-name-${i}`}
              label={t("termName", { n: i + 1 })}
              value={term.name}
              error={live[`terms.${i}.name`]}
              onChange={(x) => patch(i, { name: x })}
            />
            <div className="grid grid-cols-2 gap-3">
              <Txt
                id={`t-start-${i}`}
                type="date"
                label={t("termStart")}
                value={term.start}
                error={live[`terms.${i}.start`]}
                onChange={(x) => patch(i, { start: x })}
              />
              <Txt
                id={`t-end-${i}`}
                type="date"
                label={t("termEnd")}
                value={term.end}
                error={live[`terms.${i}.end`]}
                onChange={(x) => patch(i, { end: x })}
              />
            </div>
            <div className="flex gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                disabled={i === 0}
                aria-label={t("termUp", { n: i + 1 })}
                onClick={() => move(i, -1)}
              >
                <ArrowUp aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                disabled={i === v.terms.length - 1}
                aria-label={t("termDown", { n: i + 1 })}
                onClick={() => move(i, 1)}
              >
                <ArrowDown aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={t("termRemove", { n: i + 1 })}
                onClick={() =>
                  set(
                    "terms",
                    v.terms.filter((_, j) => j !== i),
                  )
                }
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          </div>
        ))}
        {errors.terms ? <FieldError>{t("errors.tooMany")}</FieldError> : null}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-fit"
          disabled={v.terms.length >= MAX_TERMS}
          onClick={() =>
            set("terms", [
              ...v.terms,
              {
                id: `t${Date.now().toString(36)}`,
                name: "",
                start: "",
                end: "",
              },
            ])
          }
        >
          <Plus aria-hidden="true" />
          {t("addTerm")}
        </Button>
        <p className="text-muted-foreground flex items-start gap-1 text-xs">
          <TriangleAlert
            aria-hidden="true"
            className="mt-0.5 size-3 shrink-0"
          />
          {t("termPages")}
        </p>
      </fieldset>
      <fieldset className="grid gap-2">
        <legend className="text-sm font-medium">{t("fields.offDays")}</legend>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {[1, 2, 3, 4, 5, 6, 0].map((d) => (
            <div key={d} className="flex items-center gap-2">
              <Checkbox
                id={`off-${d}`}
                checked={v.offDays.includes(d)}
                onCheckedChange={() => set("offDays", toggle(v.offDays, d))}
              />
              <FieldLabel htmlFor={`off-${d}`} className="font-normal">
                {t(`days.${d}` as never)}
              </FieldLabel>
            </div>
          ))}
        </div>
      </fieldset>
    </>
  );
}

// --- Registration and bank --------------------------------------------------

function RegistrationForm({
  initial: v,
  errors,
  change,
}: FormProps<"registration">) {
  const t = useTranslations("School");
  const o = useOptions();
  const set = <K extends keyof Registration>(k: K, x: Registration[K]) =>
    change({ ...v, [k]: x });
  return (
    <>
      <Txt
        id="s-regno"
        label={t("fields.registrationNo")}
        dir="ltr"
        value={v.registrationNo}
        error={errors.registrationNo}
        onChange={(x) => set("registrationNo", x)}
      />
      <Txt
        id="s-auth"
        label={t("fields.authority")}
        value={v.authority}
        error={errors.authority}
        onChange={(x) => set("authority", x)}
      />
      <Pick
        id="s-board"
        label={t("fields.board")}
        value={v.board}
        options={o.boards}
        onChange={(x) => set("board", x)}
      />
      <Txt
        id="s-bcode"
        label={t("fields.boardCode")}
        dir="ltr"
        value={v.boardCode}
        error={errors.boardCode}
        onChange={(x) => set("boardCode", x)}
      />
      <Txt
        id="s-ntn"
        label={t("fields.ntn")}
        dir="ltr"
        value={v.ntn}
        error={errors.ntn}
        onChange={(x) => set("ntn", x)}
      />
    </>
  );
}

function BankForm({ initial: v, errors, change }: FormProps<"bank">) {
  const t = useTranslations("School");
  const set = <K extends keyof Bank>(k: K, x: Bank[K]) =>
    change({ ...v, [k]: x });
  return (
    <>
      <p className="text-muted-foreground text-sm">{t("bankNote")}</p>
      <Txt
        id="s-bank"
        label={t("fields.bankName")}
        value={v.bankName}
        error={errors.bankName}
        onChange={(x) => set("bankName", x)}
      />
      <Txt
        id="s-branch"
        label={t("fields.branch")}
        value={v.branch}
        error={errors.branch}
        onChange={(x) => set("branch", x)}
      />
      <Txt
        id="s-title"
        label={t("fields.accountTitle")}
        value={v.accountTitle}
        error={errors.accountTitle}
        onChange={(x) => set("accountTitle", x)}
      />
      <Txt
        id="s-acct"
        label={t("fields.accountNo")}
        dir="ltr"
        value={v.accountNo}
        error={errors.accountNo}
        onChange={(x) => set("accountNo", x)}
      />
      <Txt
        id="s-inst"
        label={t("fields.instruction")}
        value={v.instruction}
        error={errors.instruction}
        onChange={(x) => set("instruction", x)}
      />
    </>
  );
}
