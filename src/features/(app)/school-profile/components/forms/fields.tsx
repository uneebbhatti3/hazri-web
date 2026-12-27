"use client";

import { useTranslations } from "next-intl";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import { errorKey } from "../../lib/params";

function Err({ code }: { code?: string }) {
  const te = useTranslations("School.errors");
  return code ? <FieldError>{te(errorKey(code))}</FieldError> : null;
}

export function Txt({
  id,
  label,
  value,
  onChange,
  error,
  dir,
  placeholder,
  type = "text",
  inputMode,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  dir?: "ltr" | "rtl";
  placeholder?: string;
  type?: string;
  inputMode?: "numeric" | "tel" | "email" | "url";
}) {
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        type={type}
        dir={dir}
        inputMode={inputMode}
        placeholder={placeholder}
        value={value}
        aria-invalid={Boolean(error)}
        onChange={(e) => onChange(e.target.value)}
      />
      <Err code={error} />
    </Field>
  );
}

export function Lines({
  id,
  label,
  value,
  onChange,
  error,
  dir,
}: {
  id: string;
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  error?: string;
  dir?: "ltr" | "rtl";
}) {
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Textarea
        id={id}
        dir={dir}
        rows={2}
        value={value.join("\n")}
        aria-invalid={Boolean(error)}
        onChange={(e) => onChange(e.target.value.split("\n"))}
      />
      <Err code={error} />
    </Field>
  );
}

export function Pick<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
  error,
}: {
  id: string;
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  error?: string;
}) {
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select
        items={options}
        value={value}
        onValueChange={(v) => v !== null && onChange(v as T)}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Err code={error} />
    </Field>
  );
}
