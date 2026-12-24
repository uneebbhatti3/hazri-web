"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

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
import {
  CATEGORIES,
  DEPARTMENTS,
  DESIGNATIONS,
  EMPLOYMENT_TYPES,
  GENDERS,
  TODAY_ISO,
  type StaffMember,
} from "@/lib/mock/staff-shared";

import { useAddStaff, useMember, useUpdateStaff } from "../../hooks/use-staff";
import { errorKey } from "../../lib/errors";
import { staffSchema, type StaffInput } from "../../schemas/staff.schema";
import { useStaffActions } from "../actions-provider";

import { FormButtons, ResultError, type SheetProps } from "./dialog-parts";

const EMPTY: StaffInput = {
  name: "",
  gender: "male",
  dob: "",
  phone: "",
  email: "",
  address: "",
  cnic: "",
  emergencyName: "",
  emergencyPhone: "",
  qualification: "",
  experienceYears: 0,
  category: "teacher",
  designation: "Teacher",
  department: "Sciences",
  employmentType: "full_time",
  joinedOn: TODAY_ISO,
  contractEndsOn: "",
  salaryRupees: 0,
  subjects: "",
};

const fromMember = (m: StaffMember): StaffInput => ({
  name: m.name,
  gender: m.gender,
  dob: m.dob,
  phone: m.phone,
  email: m.email ?? "",
  address: m.address,
  cnic: m.cnic ?? "",
  emergencyName: m.emergencyName ?? "",
  emergencyPhone: m.emergencyPhone ?? "",
  qualification: m.qualification,
  experienceYears: m.experienceYears,
  category: m.category,
  designation: m.designation,
  department: m.department,
  employmentType: m.employmentType,
  joinedOn: m.joinedOn,
  contractEndsOn: m.contractEndsOn ?? "",
  salaryRupees: Math.round(m.salaryPaisa / 100),
  subjects: m.subjects.join(", "),
});

/** Add a staff member, or edit one. A long form lives in a sheet and not on a page of its own. */
export function StaffSheet({
  editId,
  onClose,
  finalFocus,
}: SheetProps & { editId: string | null }) {
  const t = useTranslations("Staff.sheet");
  const side = useDirection() === "rtl" ? "left" : "right";
  const member = useMember(editId);
  const loading = editId !== null && member.isPending;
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
          </div>
        ) : (
          <StaffForm
            editId={editId}
            initial={member.data ? fromMember(member.data) : EMPTY}
            onClose={onClose}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

type Choice =
  "gender" | "category" | "employmentType" | "designation" | "department";

function StaffForm({
  editId,
  initial,
  onClose,
}: {
  editId: string | null;
  initial: StaffInput;
  onClose: () => void;
}) {
  const t = useTranslations("Staff.sheet");
  const tc = useTranslations("Staff.directory");
  const te = useTranslations("Staff.errors");
  const { announce, permissions } = useStaffActions();
  const add = useAddStaff();
  const update = useUpdateStaff(editId ?? "");
  const form = useForm<StaffInput>({
    resolver: zodResolver(staffSchema),
    defaultValues: initial,
  });
  const { errors } = form.formState;
  const category = useWatch({ control: form.control, name: "category" });
  const type = useWatch({ control: form.control, name: "employmentType" });

  // Changing the category offers that category's designations; keep a valid one selected.
  useEffect(() => {
    const current = form.getValues("designation");
    if (!DESIGNATIONS[category].includes(current) && !editId)
      form.setValue("designation", DESIGNATIONS[category][0]!);
  }, [category, editId, form]);

  const submit = form.handleSubmit(async (input) => {
    const result = await (editId ? update : add).mutateAsync(input);
    if (result.ok) {
      announce(t(editId ? "savedEdit" : "savedAdd", { name: input.name }));
      return onClose();
    }
    // A CNIC already on another staff member shows on its own field, not as a general failure.
    if ("detail" in result && result.detail === "cnic")
      return form.setError("cnic", { message: "cnicTaken" });
    form.setError("root", { message: result.error });
  });

  const err = (name: keyof StaffInput) =>
    errors[name]?.message ? (
      <FieldError>{te(errorKey(errors[name]?.message))}</FieldError>
    ) : null;
  const text = (
    name: Exclude<keyof StaffInput, "experienceYears" | "salaryRupees">,
    label: string,
    props: { type?: string; placeholder?: string } = {},
  ) => (
    <Field data-invalid={Boolean(errors[name])}>
      <FieldLabel htmlFor={`staff-${name}`}>{label}</FieldLabel>
      <Input
        id={`staff-${name}`}
        aria-invalid={Boolean(errors[name])}
        {...props}
        {...form.register(name)}
      />
      {err(name)}
    </Field>
  );
  const choose = (
    name: Choice,
    label: string,
    values: readonly string[],
    labelOf: (v: string) => string,
  ) => {
    const items = values.map((v) => ({ value: v, label: labelOf(v) }));
    return (
      <Field>
        <FieldLabel htmlFor={`staff-${name}`}>{label}</FieldLabel>
        <Controller
          control={form.control}
          name={name}
          render={({ field }) => (
            <Select
              items={items}
              value={field.value}
              onValueChange={(v) => v && field.onChange(v)}
              disabled={editId !== null && name === "category"}
            >
              <SelectTrigger id={`staff-${name}`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {items.map((i) => (
                  <SelectItem key={i.value} value={i.value}>
                    {i.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </Field>
    );
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-6 p-4">
      <FieldSet>
        <FieldLegend>{t("personal")}</FieldLegend>
        <FieldGroup>
          {text("name", t("name"))}
          <div className="grid gap-4 sm:grid-cols-2">
            {choose("gender", t("gender"), GENDERS, (v) =>
              t(`genders.${v}` as never),
            )}
            {text("dob", t("dob"), { type: "date" })}
            {text("phone", t("phone"), { placeholder: "0300-1234567" })}
            {text("email", t("email"), { type: "email" })}
            {text("cnic", t("cnic"), { placeholder: "35202-1234567-1" })}
          </div>
          {text("address", t("address"))}
        </FieldGroup>
      </FieldSet>
      <FieldSet>
        <FieldLegend>{t("emergency")}</FieldLegend>
        <FieldGroup className="sm:grid sm:grid-cols-2">
          {text("emergencyName", t("emergencyName"))}
          {text("emergencyPhone", t("emergencyPhone"), {
            placeholder: "0300-1234567",
          })}
        </FieldGroup>
      </FieldSet>
      <FieldSet>
        <FieldLegend>{t("job")}</FieldLegend>
        <FieldGroup>
          <div className="grid gap-4 sm:grid-cols-2">
            {choose("category", t("category"), CATEGORIES, (v) =>
              tc(`categories.${v}` as never),
            )}
            {choose(
              "designation",
              t("designation"),
              DESIGNATIONS[category],
              (v) => v,
            )}
            {choose("department", t("department"), DEPARTMENTS, (v) => v)}
            {choose(
              "employmentType",
              t("employmentType"),
              EMPLOYMENT_TYPES,
              (v) => tc(`types.${v}` as never),
            )}
            {text("joinedOn", t("joinedOn"), { type: "date" })}
            {type === "contract"
              ? text("contractEndsOn", t("contractEndsOn"), { type: "date" })
              : null}
            {text("qualification", t("qualification"))}
            <Field data-invalid={Boolean(errors.experienceYears)}>
              <FieldLabel htmlFor="staff-experienceYears">
                {t("experienceYears")}
              </FieldLabel>
              <Input
                id="staff-experienceYears"
                type="number"
                min={0}
                {...form.register("experienceYears", { valueAsNumber: true })}
              />
              {err("experienceYears")}
            </Field>
            {permissions.viewSalary ? (
              <Field data-invalid={Boolean(errors.salaryRupees)}>
                <FieldLabel htmlFor="staff-salaryRupees">
                  {t("salary")}
                </FieldLabel>
                <Input
                  id="staff-salaryRupees"
                  type="number"
                  min={0}
                  {...form.register("salaryRupees", { valueAsNumber: true })}
                />
                {err("salaryRupees")}
              </Field>
            ) : null}
          </div>
          {category === "teacher"
            ? text("subjects", t("subjects"), {
                placeholder: t("subjectsHint"),
              })
            : null}
        </FieldGroup>
      </FieldSet>
      {errors.root?.message ? (
        <ResultError error={errors.root.message} />
      ) : null}
      <FormButtons
        pending={add.isPending || update.isPending}
        label={t(editId ? "save" : "add")}
        onCancel={onClose}
      />
    </form>
  );
}
