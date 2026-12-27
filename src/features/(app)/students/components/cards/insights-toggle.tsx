"use client";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

/** Hide insights / Show insights around the charts. */
export function InsightsToggle({ children }: { children: React.ReactNode }) {
  const t = useTranslations("Students.insights");
  const [open, setOpen] = useState(true);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="grid gap-2">
      <CollapsibleTrigger
        render={<Button variant="ghost" size="sm" className="w-fit" />}
      >
        <ChevronDown aria-hidden="true" className={open ? "" : "-rotate-90"} />
        {open ? t("hide") : t("show")}
      </CollapsibleTrigger>
      <CollapsibleContent>{children}</CollapsibleContent>
    </Collapsible>
  );
}
