"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { Printer, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  METHODS,
  type ChallanRow,
  type Method,
  type ReceiptDetail,
} from "@/lib/mock/fees-shared";

import {
  useCollect,
  useOpenChallans,
  useStudentSearch,
} from "../hooks/use-fees";

import { useFeesActions } from "./fees-actions";
import { Picker, errorKey, useDates, useMoney } from "./shared";

export type StudentHit = {
  id: string;
  name: string;
  roll: string;
  section: string;
  guardianPhone: string;
  owingRupees: number;
};

/** How much of the payment each challan takes, oldest first. */
function allocate(rows: ChallanRow[], amount: number) {
  let left = amount;
  const out: { row: ChallanRow; take: number }[] = [];
  for (const row of rows) {
    const take = Math.min(left, row.balanceRupees);
    left -= take;
    out.push({ row, take });
  }
  return out;
}

/** Search-first payment collection. One receipt can settle several challans, siblings included, oldest first. */
export function CollectDialog({
  seed,
  challanId,
  onClose,
}: {
  seed?: StudentHit;
  challanId?: string;
  onClose: () => void;
}) {
  const t = useTranslations("Challans.collect");
  const te = useTranslations("Challans.errors");
  const tm = useTranslations("Challans.methods");
  const money = useMoney();
  const dates = useDates();
  const { print, announce } = useFeesActions();
  const side = useDirection() === "rtl" ? "left" : "right";
  const collect = useCollect();
  const amountId = useId();
  const referenceId = useId();

  // One key per open, so pressing Collect twice records one receipt.
  const [key, setKey] = useState(() => crypto.randomUUID());
  const [student, setStudent] = useState<StudentHit | null>(seed ?? null);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [picked, setPicked] = useState<Set<string> | null>(null);
  const [amount, setAmount] = useState<string | null>(null);
  const [method, setMethod] = useState<Method>("cash");
  const [reference, setReference] = useState("");
  const [tried, setTried] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ReceiptDetail | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const hits = useStudentSearch(student ? "" : debounced);
  const open = useOpenChallans(student ? [student.id] : []);
  const rows = useMemo(
    () => (open.data?.ok ? open.data.value : []),
    [open.data],
  );

  // Which challans are ticked: the one the link named, else all of them.
  const selected = useMemo(() => {
    const ids = new Set(rows.map((r) => r.id));
    if (picked) return new Set([...picked].filter((id) => ids.has(id)));
    if (challanId && ids.has(challanId)) return new Set([challanId]);
    return ids;
  }, [rows, picked, challanId]);
  const chosen = rows.filter((r) => selected.has(r.id));
  const total = chosen.reduce((n, r) => n + r.balanceRupees, 0);
  const entered = amount ?? String(total);
  const value = Number(entered);
  const amountBad = !Number.isInteger(value) || value <= 0;
  const tooMuch = value > total;
  const needsReference = method !== "cash" && reference.trim() === "";

  // Oldest challan first, exactly as the data layer will apply it.
  const preview = allocate(chosen, amountBad ? 0 : value);

  const failed =
    tried && (chosen.length === 0 || amountBad || tooMuch || needsReference);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    setError(null);
    if (chosen.length === 0 || amountBad || tooMuch || needsReference) return;
    const result = await collect.mutateAsync({
      idempotencyKey: key,
      challanIds: chosen.map((r) => r.id),
      amountRupees: value,
      method,
      reference: reference.trim() || undefined,
      expected: Object.fromEntries(chosen.map((r) => [r.id, r.balanceRupees])),
    });
    if (result.ok) {
      setReceipt(result.value);
      announce(t("announced", { number: result.value.number }));
      return;
    }
    // A changed balance keeps everything typed: the list reloads and the person decides again.
    if (result.code === "FEES_BALANCE_CHANGED") void open.refetch();
    setError(te(errorKey(result.code)));
  }

  function another() {
    setKey(crypto.randomUUID());
    setReceipt(null);
    setStudent(null);
    setSearch("");
    setDebounced("");
    setPicked(null);
    setAmount(null);
    setReference("");
    setMethod("cash");
    setTried(false);
    setError(null);
  }

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side={side}
        className="w-full gap-0 overflow-y-auto data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:w-2/3 data-[side=left]:sm:max-w-none data-[side=right]:sm:w-2/3 data-[side=right]:sm:max-w-none"
      >
        <SheetHeader>
          <SheetTitle>{t("title")}</SheetTitle>
          <SheetDescription>{t("description")}</SheetDescription>
        </SheetHeader>

        {receipt ? (
          <div className="grid gap-4 p-4">
            <div role="status" className="grid gap-1">
              <p className="text-lg font-semibold">
                {t("received", { amount: money(receipt.amountRupees) })}
              </p>
              <p className="text-muted-foreground text-sm">
                {t("receiptLine", {
                  number: receipt.number,
                  method: tm(receipt.method),
                  time: dates.time(receipt.paidAt),
                })}
              </p>
            </div>
            <ul className="grid gap-1 text-sm">
              {receipt.allocations.map((a) => (
                <li key={a.challanId} className="flex justify-between gap-3">
                  <span>
                    {a.student} · {dates.month(a.month)}
                  </span>
                  <span className="tabular-nums">{money(a.amountRupees)}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() =>
                  print({ kind: "receipts", ids: [receipt.number] })
                }
              >
                <Printer aria-hidden="true" />
                {t("printReceipt")}
              </Button>
              <Button variant="outline" onClick={another}>
                {t("another")}
              </Button>
              <Button variant="outline" onClick={onClose}>
                {t("done")}
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-5 p-4">
            {student ? (
              <div className="flex items-start justify-between gap-3">
                <div className="grid gap-0.5">
                  <p className="font-medium">{student.name}</p>
                  <p className="text-muted-foreground text-sm">
                    {t("studentLine", {
                      section: student.section,
                      roll: student.roll,
                      phone: student.guardianPhone,
                    })}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setStudent(null);
                    setPicked(null);
                    setAmount(null);
                  }}
                >
                  <X aria-hidden="true" />
                  {t("change")}
                </Button>
              </div>
            ) : (
              <div className="grid gap-2">
                <InputGroup>
                  <InputGroupAddon>
                    <Search aria-hidden="true" />
                  </InputGroupAddon>
                  <InputGroupInput
                    type="search"
                    autoFocus
                    aria-label={t("search")}
                    placeholder={t("search")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </InputGroup>
                {debounced.trim().length < 2 ? (
                  <p className="text-muted-foreground text-sm">
                    {t("searchHint")}
                  </p>
                ) : hits.isPending ? (
                  <Skeleton className="h-12 w-full" />
                ) : hits.data?.ok && hits.data.value.length > 0 ? (
                  <ul className="grid gap-1" aria-label={t("results")}>
                    {hits.data.value.map((h) => (
                      <li key={h.id}>
                        <Button
                          type="button"
                          variant="ghost"
                          className="h-auto min-h-11 w-full justify-between text-start whitespace-normal"
                          onClick={() => setStudent(h)}
                        >
                          <span className="grid">
                            <span className="font-medium">{h.name}</span>
                            <span className="text-muted-foreground text-xs">
                              {h.section} · {h.roll} · {h.guardianPhone}
                            </span>
                          </span>
                          <span className="text-sm tabular-nums">
                            {h.owingRupees > 0
                              ? t("owes", { amount: money(h.owingRupees) })
                              : t("clear")}
                          </span>
                        </Button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    {t("noMatch")}
                  </p>
                )}
              </div>
            )}

            {student ? (
              open.isPending ? (
                <Skeleton className="h-24 w-full" />
              ) : rows.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  {t("nothingOwed")}
                </p>
              ) : (
                <fieldset className="grid gap-2">
                  <legend className="text-sm font-medium">
                    {t("challans")}
                  </legend>
                  {rows.map((r) => (
                    <div
                      key={r.id}
                      className="flex min-h-11 items-center gap-3 rounded-lg border px-3"
                    >
                      <Checkbox
                        id={`c-${r.id}`}
                        checked={selected.has(r.id)}
                        onCheckedChange={(on) => {
                          const next = new Set(selected);
                          if (on) next.add(r.id);
                          else next.delete(r.id);
                          setPicked(next);
                          setAmount(null);
                        }}
                      />
                      <Label
                        htmlFor={`c-${r.id}`}
                        className="flex flex-1 flex-wrap items-center justify-between gap-x-3"
                      >
                        <span>
                          {r.student} · {dates.month(r.month)}
                        </span>
                        <span className="text-muted-foreground tabular-nums">
                          {money(r.balanceRupees)}
                        </span>
                      </Label>
                    </div>
                  ))}
                </fieldset>
              )
            ) : null}

            {student && rows.length > 0 ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field data-invalid={tried && (amountBad || tooMuch)}>
                    <FieldLabel htmlFor={amountId}>{t("amount")}</FieldLabel>
                    <Input
                      id={amountId}
                      inputMode="numeric"
                      value={entered}
                      aria-invalid={tried && (amountBad || tooMuch)}
                      onChange={(e) =>
                        setAmount(e.target.value.replace(/\D/g, ""))
                      }
                    />
                    {tried && amountBad ? (
                      <FieldError>{t("amountInvalid")}</FieldError>
                    ) : tried && tooMuch ? (
                      <FieldError>
                        {t("amountTooMuch", { max: money(total) })}
                      </FieldError>
                    ) : null}
                  </Field>
                  <Field>
                    <FieldLabel>{t("method")}</FieldLabel>
                    <Picker
                      label={t("method")}
                      value={method}
                      onChange={(v) =>
                        setMethod(METHODS.find((m) => m === v) ?? "cash")
                      }
                      items={METHODS.map((m) => ({ value: m, label: tm(m) }))}
                    />
                  </Field>
                </div>
                {method !== "cash" ? (
                  <Field data-invalid={tried && needsReference}>
                    <FieldLabel htmlFor={referenceId}>
                      {t("reference")}
                    </FieldLabel>
                    <Input
                      id={referenceId}
                      value={reference}
                      maxLength={60}
                      aria-invalid={tried && needsReference}
                      onChange={(e) => setReference(e.target.value)}
                    />
                    {tried && needsReference ? (
                      <FieldError>{t("referenceRequired")}</FieldError>
                    ) : null}
                  </Field>
                ) : null}

                <div className="grid gap-1" aria-live="polite">
                  <p className="text-sm font-medium">{t("preview")}</p>
                  <ul className="grid gap-1 text-sm">
                    {preview.map(({ row, take }) => (
                      <li key={row.id} className="flex justify-between gap-3">
                        <span>
                          {row.student} · {dates.month(row.month)}
                        </span>
                        <span className="tabular-nums">
                          {take === row.balanceRupees
                            ? t("settles", { amount: money(take) })
                            : t("leaves", {
                                amount: money(take),
                                balance: money(row.balanceRupees - take),
                              })}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            ) : null}

            {failed && chosen.length === 0 && rows.length > 0 ? (
              <p role="alert" className="text-danger text-sm">
                {t("pickOne")}
              </p>
            ) : null}
            {error ? (
              <p role="alert" className="text-danger text-sm">
                {error}
              </p>
            ) : null}

            <SheetFooter className="p-0">
              <Button
                type="submit"
                disabled={collect.isPending || !student || rows.length === 0}
              >
                {collect.isPending ? (
                  <>
                    <Spinner aria-hidden="true" />
                    {t("collecting")}
                  </>
                ) : (
                  t("collect", { amount: money(amountBad ? 0 : value) })
                )}
              </Button>
              <Button type="button" variant="outline" onClick={onClose}>
                {t("cancel")}
              </Button>
            </SheetFooter>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
}
