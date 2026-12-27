"use client";

import { Check, Circle, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Link, useRouter } from "@/i18n/navigation";
import { HREF_OF, type Checklist } from "@/lib/mock/onboarding-shared";

import * as service from "../services/onboarding.service";

/** Each item says done or to do in words, with its action. The count is written out too. */
export function GetStartedView({ list }: { list: Checklist }) {
  const t = useTranslations("Onboarding.started");
  const router = useRouter();
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>
          {t("progress", { done: list.done, total: list.total })}
        </CardDescription>
        <CardAction>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t("dismiss")}
            onClick={async () => {
              await service.dismissStarted();
              router.refresh();
            }}
          >
            <X aria-hidden="true" />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-2">
          {list.items.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2 text-sm">
                {item.done ? (
                  <Check aria-hidden="true" className="size-4" />
                ) : (
                  <Circle aria-hidden="true" className="size-4" />
                )}
                <span className={item.done ? "line-through" : undefined}>
                  {t(`items.${item.id}`)}
                </span>
                <span className="text-muted-foreground text-xs">
                  {item.done ? t("done") : t("todo")}
                </span>
              </span>
              {item.done ? null : (
                <Button
                  size="sm"
                  variant="outline"
                  nativeButton={false}
                  render={<Link href={HREF_OF[item.id]} />}
                >
                  {t(`actions.${item.id}`)}
                </Button>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
