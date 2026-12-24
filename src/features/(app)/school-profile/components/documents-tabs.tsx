"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Lang = "en" | "ur" | "both";
const LANGS: Lang[] = ["en", "ur", "both"];

/**
 * The four documents, each the real layout the school prints. The circular is
 * prepared in three languages by the server; the language switch changes only it.
 */
export function DocumentsTabs({
  circular,
  challan,
  receipt,
  card,
}: {
  circular: Record<Lang, string>;
  challan: React.ReactNode;
  receipt: React.ReactNode;
  card: React.ReactNode;
}) {
  const t = useTranslations("School.docs");
  const [lang, setLang] = useState<Lang>("en");
  return (
    <Tabs defaultValue="circular">
      <TabsList className="flex-wrap">
        <TabsTrigger value="circular">{t("circular")}</TabsTrigger>
        <TabsTrigger value="challan">{t("challan")}</TabsTrigger>
        <TabsTrigger value="receipt">{t("receipt")}</TabsTrigger>
        <TabsTrigger value="card">{t("card")}</TabsTrigger>
      </TabsList>
      <TabsContent value="circular" className="grid gap-3 pt-3">
        <div
          role="group"
          aria-label={t("lang")}
          className="flex flex-wrap gap-2"
        >
          {LANGS.map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={lang === l}
              onClick={() => setLang(l)}
              className="aria-pressed:bg-primary aria-pressed:text-primary-foreground rounded-md border px-3 py-1 text-sm"
            >
              {t(l)}
            </button>
          ))}
        </div>
        <iframe
          title={t("circular")}
          sandbox=""
          srcDoc={circular[lang]}
          className="h-[34rem] w-full rounded-lg border bg-white"
        />
      </TabsContent>
      <TabsContent value="challan" className="pt-3">
        <div className="overflow-x-auto rounded-lg border bg-white p-4 text-black">
          {challan}
        </div>
      </TabsContent>
      <TabsContent value="receipt" className="pt-3">
        <div className="overflow-x-auto rounded-lg border bg-white p-4 text-black">
          {receipt}
        </div>
      </TabsContent>
      <TabsContent value="card" className="pt-3">
        <div className="overflow-x-auto rounded-lg border bg-white p-4 text-black">
          {card}
        </div>
      </TabsContent>
    </Tabs>
  );
}
