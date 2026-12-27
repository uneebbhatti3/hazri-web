"use client";

import { Check, Copy, MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@/i18n/navigation";
import type { SetupResult } from "@/lib/mock/onboarding-shared";

export type DoneInvitation = {
  name: string;
  email: string;
  roleId: string;
  link: string;
  expiresAt: string;
};

function Invitation({ i }: { i: DoneInvitation }) {
  const t = useTranslations("Roles.invite");
  const [copied, setCopied] = useState(false);
  const text = t("messageText", {
    name: i.name,
    link: i.link,
    expires: i.expiresAt,
  });
  return (
    <li className="grid gap-2 rounded-xl border p-4">
      <p className="font-medium">
        {i.name} <span className="text-muted-foreground">· {i.email}</span>
      </p>
      <Textarea
        readOnly
        rows={4}
        value={text}
        aria-label={`${t("messageLabel")}: ${i.name}`}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={async () => {
            await navigator.clipboard.writeText(text);
            setCopied(true);
          }}
        >
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied ? t("copied") : t("copy")}
        </Button>
        <Button
          type="button"
          variant="outline"
          nativeButton={false}
          render={
            <a
              href={`https://wa.me/?text=${encodeURIComponent(text)}`}
              target="_blank"
              rel="noopener noreferrer"
            />
          }
        >
          <MessageCircle aria-hidden="true" />
          {t("whatsapp")}
        </Button>
      </div>
    </li>
  );
}

/** The success screen. It never redirects by itself: the owner reads it, then chooses where to go. */
export function DoneScreen({
  result,
  invitations,
}: {
  result: SetupResult | null;
  invitations: DoneInvitation[];
}) {
  const t = useTranslations("Onboarding.done");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-6 p-4 md:p-6">
      <div className="grid gap-2">
        <h1
          ref={heading}
          tabIndex={-1}
          className="text-2xl font-semibold outline-none"
        >
          {t("title")}
        </h1>
        {result ? (
          <p className="text-lg">
            {t("created", {
              classes: result.classes,
              sections: result.sections,
            })}
          </p>
        ) : null}
      </div>
      {invitations.length > 0 ? (
        <section className="grid gap-3">
          <h2 className="font-medium">{t("invitations")}</h2>
          <p className="text-muted-foreground text-sm">{t("notSent")}</p>
          <ul className="grid gap-3">
            {invitations.map((i) => (
              <Invitation key={i.email} i={i} />
            ))}
          </ul>
        </section>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button nativeButton={false} render={<Link href="/dashboard" />}>
          {t("dashboard")}
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/school-profile" />}
        >
          {t("profile")}
        </Button>
      </div>
    </div>
  );
}
