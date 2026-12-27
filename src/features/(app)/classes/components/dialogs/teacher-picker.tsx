"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { NO_TEACHER } from "../../schemas/class.schema";
import { useFormOptions } from "../../hooks/use-class-mutations";

/** Searchable list of teachers. Options are fetched when the picker first renders, never with the page. */
export function TeacherPicker({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (teacherId: string) => void;
  label: string;
}) {
  const t = useTranslations("Classes.dialog");
  const options = useFormOptions(true);
  const [query, setQuery] = useState("");
  const listId = useId();
  const teachers = (options.data?.teachers ?? []).filter((x) =>
    x.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="grid gap-2">
      <InputGroup>
        <InputGroupInput
          type="search"
          aria-label={t("searchTeachers")}
          aria-controls={listId}
          placeholder={t("searchTeachers")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </InputGroup>
      <ul
        id={listId}
        aria-label={label}
        className="max-h-48 overflow-y-auto rounded-lg border p-1"
      >
        {options.isPending ? (
          <li className="grid gap-1 p-1">
            <Skeleton className="h-8" />
            <Skeleton className="h-8" />
            <Skeleton className="h-8" />
          </li>
        ) : (
          <>
            <li>
              <PickerRow
                selected={value === NO_TEACHER}
                onClick={() => onChange(NO_TEACHER)}
              >
                {t("noTeacherOption")}
              </PickerRow>
            </li>
            {teachers.map((x) => (
              <li key={x.id}>
                <PickerRow
                  selected={value === x.id}
                  onClick={() => onChange(x.id)}
                >
                  <span>{x.name}</span>
                  {x.sectionLabel ? (
                    <span className="text-muted-foreground ms-auto text-xs">
                      {t("leads", { section: x.sectionLabel })}
                    </span>
                  ) : null}
                </PickerRow>
              </li>
            ))}
            {teachers.length === 0 && query ? (
              <li className="text-muted-foreground p-2 text-sm">
                {t("noTeacherMatch")}
              </li>
            ) : null}
          </>
        )}
      </ul>
    </div>
  );
}

function PickerRow({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      aria-pressed={selected}
      onClick={onClick}
      className={cn("w-full justify-start rounded-md", selected && "bg-muted")}
    >
      <Check
        aria-hidden="true"
        className={cn("size-4 shrink-0", !selected && "invisible")}
      />
      {children}
    </Button>
  );
}
