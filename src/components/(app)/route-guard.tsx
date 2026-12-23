"use client";

import { ShieldOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { createContext, useContext, useMemo } from "react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { canOpen, routeOf } from "@/config/routes";
import { Link, usePathname } from "@/i18n/navigation";

const Granted = createContext<ReadonlySet<string>>(new Set());
/** What the session's role holds. Resolved once in the layout, so nothing here asks the server. */
export const useGranted = () => useContext(Granted);

export function Forbidden() {
  const t = useTranslations("Forbidden");
  return (
    <Empty className="m-auto max-w-md">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ShieldOff aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>{t("title")}</EmptyTitle>
        <EmptyDescription>{t("description")}</EmptyDescription>
      </EmptyHeader>
      <Button
        variant="outline"
        nativeButton={false}
        render={<Link href="/dashboard" />}
      >
        {t("home")}
      </Button>
    </Empty>
  );
}

/** Shows the Forbidden state in place of a page the role cannot open. The API stays the real authority. */
export function RouteGuard({
  granted,
  children,
}: {
  granted: readonly string[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const set = useMemo(() => new Set(granted), [granted]);
  return (
    <Granted.Provider value={set}>
      {canOpen(routeOf(pathname), set) ? children : <Forbidden />}
    </Granted.Provider>
  );
}
