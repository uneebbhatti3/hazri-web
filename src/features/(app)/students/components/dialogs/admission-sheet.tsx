"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { zodResolver } from "@hookform/resolvers/zod";
import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import {
  Controller,
  useForm,
  useWatch,
  type UseFormReturn,
} from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  PHONE_PATTERN,
  RELATIONS,
  TODAY_ISO,
  type StudentDetail,
} from "@/lib/mock/students-shared";

import {
  useAdmit,
  useGuardianByPhone,
  useNextRoll,
  useSectionOptions,
  useStudent,
  useUpdate,
} from "../../hooks/use-students";
import { errorKey } from "../../lib/errors";
import {
  admissionSchema,
  type AdmissionInput,
} from "../../schemas/student.schema";
import { useStudentsActions, type DialogAction } from "../actions-provider";

import {
  ErrorSummary,
  FormButtons,
  ResultError,
  type DialogProps,
} from "./dialog-parts";

type Props = DialogProps<Extract<DialogAction, { type: "admit" | "edit" }>>;

const EMPTY: AdmissionInput = {
  name: "",
  gender: "male",
  dob: "",
  previousSchool: "",
  bForm: "",
  address: "",
  medicalNotes: "",
  guardianName: "",
  guardianRelation: "father",
  guardianPhone: "",
  existingGuardianId: "",
  secondName: "",
  secondRelation: "mother",
  secondPhone: "",
  sectionId: "",
  roll: "",
  admittedOn: TODAY_ISO,
  confirmDuplicate: false,
};

const fromDetail = (s: StudentDetail): AdmissionInput => {
  const [first, second] = s.guardians;
  return {
    ...EMPTY,
    name: s.name,
    gender: s.gender,
    dob: s.dob ?? "",
    previousSchool: s.previousSchool ?? "",
    bForm: s.bForm ?? "",
    address: s.address,
    medicalNotes: s.medicalNotes ?? "",
    guardianName: first?.name ?? "",
    guardianRelation: first?.relation ?? "father",
    guardianPhone: first?.phone ?? "",
    secondName: second?.name ?? "",
    secondRelation: second?.relation ?? "mother",
    secondPhone: second?.phone ?? "",
    sectionId: s.sectionId,
    roll: s.roll,
    admittedOn: s.admittedOn,
  };
};

/** The admission sheet, also used to edit a student. Long forms live here and not on a page of their own. */
export function AdmissionSheet({ action, onClose, finalFocus }: Props) {
  const t = useTranslations("Students.sheet");
  const side = useDirection() === "rtl" ? "left" : "right";
  const editId = action.type === "edit" ? action.id : null;
  const student = useStudent(editId);
  const loading = editId !== null && student.isPending;

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={side}
        finalFocus={finalFocus}
        className="w-full gap-0 overflow-y-auto data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-2xl data-[side=right]:sm:max-w-2xl"
      >
        <SheetHeader>
          <SheetTitle>{t(editId ? "editTitle" : "addTitle")}</SheetTitle>
          <SheetDescription>
            {t(editId ? "editDescription" : "addDescription")}
          </SheetDescription>
        </SheetHeader>
        {loading ? (
          <div className="grid gap-3 p-4">
            <Skeleton className="h-9" />
            <Skeleton className="h-9" />
            <Skeleton className="h-9" />
            <Skeleton className="h-24" />
          </div>
        ) : editId && !student.data ? (
          <div className="p-4">
            <ResultError error="notFound" />
          </div>
        ) : (
          <AdmissionForm
            studentId={editId}
            initial={student.data ? fromDetail(student.data) : EMPTY}
            onClose={onClose}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function AdmissionForm({
  studentId,
  initial,
  onClose,
}: {
  studentId: string | null;
  initial: AdmissionInput;
  onClose: () => void;
}) {
  const t = useTranslations("Students.sheet");
  const te = useTranslations("Students.errors");
  const { announce } = useStudentsActions();
  const admit = useAdmit();
  const update = useUpdate(studentId ?? "");
  const editing = studentId !== null;
  const form = useForm<AdmissionInput>({
    resolver: zodResolver(admissionSchema),
    defaultValues: initial,
  });
  const { errors, isSubmitted } = form.formState;
  const [sectionId, phone, existingId, dob, confirm] = useWatch({
    control: form.control,
    name: [
      "sectionId",
      "guardianPhone",
      "existingGuardianId",
      "dob",
      "confirmDuplicate",
    ],
  });
  const sections = useSectionOptions();
  const roll = useNextRoll(editing ? "" : sectionId);
  const match = useGuardianByPhone(
    phone,
    !editing && PHONE_PATTERN.test(phone) && !existingId,
  );
  const chosen = sections.data?.find((s) => s.id === sectionId);
  const pending = admit.isPending || update.isPending;

  // Suggest the next free roll number whenever a section is picked.
  useEffect(() => {
    if (roll.data && !editing) form.setValue("roll", roll.data);
  }, [roll.data, editing, form]);

  const grade = Number(chosen?.label.match(/(\d+)/)?.[1] ?? 0);
  const age = dob
    ? new Date("2026-12-12").getFullYear() - Number(dob.slice(0, 4))
    : null;
  const ageOff = Boolean(
    age !== null && grade && Math.abs(age - (grade + 5)) > 3,
  );

  const submit = form.handleSubmit(async (input) => {
    const result = editing
      ? await update.mutateAsync(input)
      : await admit.mutateAsync(input);
    if (result.ok) {
      announce(t(editing ? "saved" : "admitted", { name: input.name }));
      return onClose();
    }
    if (result.error === "duplicate")
      form.setError("name", { message: "duplicate" });
    else if (result.error === "rollTaken")
      form.setError("roll", { message: "rollTaken" });
    else if (result.error === "phoneTaken")
      form.setError("guardianPhone", { message: "phoneTaken" });
    else form.setError("root", { message: result.error });
  });

  const summary = isSubmitted
    ? [...Object.values(errors).map((e) => e?.message), errors.root?.message]
        .filter((m): m is string => Boolean(m))
        .map((m) => te(errorKey(m)))
    : [];
  const duplicate = errors.name?.message === "duplicate";
  const genders = [
    { value: "male", label: t("male") },
    { value: "female", label: t("female") },
  ];
  const relations = RELATIONS.map((r) => ({
    value: r,
    label: t(`relations.${r}`),
  }));
  const sectionItems = (sections.data ?? []).map((s) => ({
    value: s.id,
    label: `${s.label} · ${s.seatsLeft > 0 ? t("seatsLeft", { count: s.seatsLeft }) : t("overBy", { count: -s.seatsLeft })}`,
  }));

  return (
    <form noValidate onSubmit={submit} className="grid gap-6 p-4">
      <FieldSet>
        <FieldLegend>{t("student")}</FieldLegend>
        <FieldGroup>
          <TextField
            form={form}
            name="name"
            label={t("name")}
            required
            error={errors.name?.message}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="gender">{t("gender")}</FieldLabel>
              <Controller
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <Select
                    items={genders}
                    value={field.value}
                    onValueChange={(v) => v && field.onChange(v)}
                  >
                    <SelectTrigger id="gender" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {genders.map((g) => (
                        <SelectItem key={g.value} value={g.value}>
                          {g.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
            <Field data-invalid={Boolean(errors.dob)}>
              <FieldLabel htmlFor="dob">{t("dob")}</FieldLabel>
              <Input
                id="dob"
                type="date"
                aria-invalid={Boolean(errors.dob)}
                {...form.register("dob")}
              />
            </Field>
          </div>
          {ageOff ? (
            <p
              role="status"
              className="text-warning flex items-start gap-2 text-sm"
            >
              <TriangleAlert
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              {t("ageWarning", { grade })}
            </p>
          ) : null}
          <TextField
            form={form}
            name="previousSchool"
            label={t("previousSchool")}
            error={errors.previousSchool?.message}
          />
          <TextField
            form={form}
            name="bForm"
            label={t("bForm")}
            hint={t("bFormHint")}
            error={errors.bForm?.message}
            ltr
          />
          <TextField
            form={form}
            name="address"
            label={t("address")}
            required
            error={errors.address?.message}
          />
          <Field>
            <FieldLabel htmlFor="medicalNotes">{t("medical")}</FieldLabel>
            <Textarea
              id="medicalNotes"
              rows={2}
              {...form.register("medicalNotes")}
            />
          </Field>
        </FieldGroup>
      </FieldSet>

      <FieldSet>
        <FieldLegend>{t("guardians")}</FieldLegend>
        <FieldGroup>
          <TextField
            form={form}
            name="guardianPhone"
            label={t("phone")}
            hint={t("phoneHint")}
            required
            error={errors.guardianPhone?.message}
            ltr
            disabled={Boolean(existingId)}
          />
          {match.data ? (
            <div
              role="status"
              className="grid gap-2 rounded-lg border p-3 text-sm"
            >
              <p className="font-medium">
                {t("guardianFound", { name: match.data.guardian.name })}
              </p>
              <p className="text-muted-foreground">
                {match.data.children.length
                  ? t("children", {
                      list: match.data.children
                        .map((c) => `${c.name} (${c.sectionLabel})`)
                        .join(", "),
                    })
                  : t("noChildren")}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-fit"
                onClick={() => {
                  form.setValue("existingGuardianId", match.data!.guardian.id);
                  form.setValue("guardianName", match.data!.guardian.name);
                  form.setValue(
                    "guardianRelation",
                    match.data!.guardian.relation,
                  );
                }}
              >
                {t("link", { name: match.data.guardian.name })}
              </Button>
            </div>
          ) : null}
          {existingId ? (
            <p className="flex items-center gap-2 text-sm">
              {t("linked", { name: form.getValues("guardianName") })}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  form.setValue("existingGuardianId", "");
                }}
              >
                {t("unlink")}
              </Button>
            </p>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              form={form}
              name="guardianName"
              label={t("guardianName")}
              required
              error={errors.guardianName?.message}
              disabled={Boolean(existingId)}
            />
            <Field>
              <FieldLabel htmlFor="guardianRelation">
                {t("relation")}
              </FieldLabel>
              <Controller
                control={form.control}
                name="guardianRelation"
                render={({ field }) => (
                  <Select
                    items={relations}
                    value={field.value}
                    disabled={Boolean(existingId)}
                    onValueChange={(v) => v && field.onChange(v)}
                  >
                    <SelectTrigger id="guardianRelation" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {relations.map((r) => (
                        <SelectItem key={r.value} value={r.value}>
                          {r.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
          </div>
          {editing ? null : (
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField
                form={form}
                name="secondName"
                label={t("secondName")}
                error={errors.secondName?.message}
              />
              <Field>
                <FieldLabel htmlFor="secondRelation">
                  {t("relation")}
                </FieldLabel>
                <Controller
                  control={form.control}
                  name="secondRelation"
                  render={({ field }) => (
                    <Select
                      items={relations}
                      value={field.value}
                      onValueChange={(v) => v && field.onChange(v)}
                    >
                      <SelectTrigger id="secondRelation" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {relations.map((r) => (
                          <SelectItem key={r.value} value={r.value}>
                            {r.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
              <TextField
                form={form}
                name="secondPhone"
                label={t("secondPhone")}
                error={errors.secondPhone?.message}
                ltr
              />
            </div>
          )}
        </FieldGroup>
      </FieldSet>

      {editing ? null : (
        <FieldSet>
          <FieldLegend>{t("placement")}</FieldLegend>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field data-invalid={Boolean(errors.sectionId)}>
                <FieldLabel htmlFor="sectionId">{t("section")}</FieldLabel>
                {sections.isPending ? (
                  <Skeleton className="h-9" />
                ) : (
                  <Controller
                    control={form.control}
                    name="sectionId"
                    render={({ field }) => (
                      <Select
                        items={sectionItems}
                        value={field.value || null}
                        onValueChange={(v) => v && field.onChange(v)}
                      >
                        <SelectTrigger id="sectionId" className="w-full">
                          <SelectValue placeholder={t("chooseSection")} />
                        </SelectTrigger>
                        <SelectContent>
                          {sectionItems.map((s) => (
                            <SelectItem key={s.value} value={s.value}>
                              {s.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                )}
                {errors.sectionId?.message ? (
                  <FieldError>
                    {te(errorKey(errors.sectionId.message))}
                  </FieldError>
                ) : null}
              </Field>
              <TextField
                form={form}
                name="roll"
                label={t("roll")}
                required
                error={errors.roll?.message}
              />
              <Field data-invalid={Boolean(errors.admittedOn)}>
                <FieldLabel htmlFor="admittedOn">{t("admittedOn")}</FieldLabel>
                <Input
                  id="admittedOn"
                  type="date"
                  {...form.register("admittedOn")}
                />
              </Field>
            </div>
            {chosen && chosen.seatsLeft <= 0 ? (
              <p
                role="status"
                className="text-warning flex items-start gap-2 text-sm"
              >
                <TriangleAlert
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                {t("overCapacity")}
              </p>
            ) : null}
            <p className="text-muted-foreground text-sm">
              {t("admissionNumber")}
            </p>
          </FieldGroup>
        </FieldSet>
      )}

      {duplicate && !confirm ? (
        <div
          role="alert"
          className="border-warning/40 grid gap-2 rounded-lg border p-3 text-sm"
        >
          <p className="text-warning flex items-start gap-2 font-medium">
            <TriangleAlert
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            {t("duplicate")}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit"
            onClick={() => {
              form.setValue("confirmDuplicate", true);
              form.clearErrors("name");
              void submit();
            }}
          >
            {t("admitAnyway")}
          </Button>
        </div>
      ) : null}
      <ErrorSummary messages={summary} />
      <FormButtons
        pending={pending}
        label={t(editing ? "save" : "admit")}
        onCancel={onClose}
      />
    </form>
  );
}

/** A labelled text input wired to the form, with its error shown under it. */
function TextField({
  form,
  name,
  label,
  error,
  required,
  hint,
  ltr,
  disabled,
}: {
  form: UseFormReturn<AdmissionInput>;
  name: Exclude<
    keyof AdmissionInput,
    "confirmDuplicate" | "gender" | "guardianRelation" | "secondRelation"
  >;
  label: string;
  error?: string;
  required?: boolean;
  hint?: string;
  ltr?: boolean;
  disabled?: boolean;
}) {
  const te = useTranslations("Students.errors");
  const t = useTranslations("Students.sheet");
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={name}>
        {label}
        {required ? (
          <span className="text-muted-foreground font-normal">
            {" "}
            ({t("required")})
          </span>
        ) : null}
      </FieldLabel>
      <Input
        id={name}
        dir={ltr ? "ltr" : undefined}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        autoComplete="off"
        {...form.register(name)}
      />
      {hint ? <p className="text-muted-foreground text-xs">{hint}</p> : null}
      {error ? <FieldError>{te(errorKey(error))}</FieldError> : null}
    </Field>
  );
}
