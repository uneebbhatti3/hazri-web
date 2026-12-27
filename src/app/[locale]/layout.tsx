import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import {
  Geist,
  Geist_Mono,
  Noto_Naskh_Arabic,
  Noto_Nastaliq_Urdu,
} from "next/font/google";
import { notFound } from "next/navigation";

import { siteConfig } from "@/config/site";
import { getDirection, routing } from "@/i18n/routing";
import { DirectionProvider } from "@/providers/direction-provider";
import { QueryProvider } from "@/providers/query-provider";

import "@/styles/globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});
// Not preloaded: the browser downloads the Urdu faces only when a page uses them.
const notoNaskh = Noto_Naskh_Arabic({
  variable: "--font-noto-naskh",
  subsets: ["arabic"],
  preload: false,
});
const notoNastaliq = Noto_Nastaliq_Urdu({
  variable: "--font-noto-nastaliq",
  subsets: ["arabic"],
  preload: false,
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};

  const t = await getTranslations({ locale, namespace: "Metadata" });
  const values = { name: siteConfig.name };
  return {
    title: {
      default: t("title", values),
      template: `%s | ${siteConfig.name}`,
    },
    description: t("description"),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const direction = getDirection(locale);
  // Only the namespaces that client components read are sent to the browser.
  const messages = await getMessages();
  const clientMessages = {
    Common: messages.Common,
    Nav: messages.Nav,
    Register: messages.Register,
    Ledger: messages.Ledger,
    Errors: messages.Errors,
    Contact: messages.Contact,
    Auth: messages.Auth,
    Dashboard: messages.Dashboard,
    AppNav: messages.AppNav,
    School: messages.School,
    Onboarding: messages.Onboarding,
    Classes: messages.Classes,
    Timetable: messages.Timetable,
    Students: messages.Students,
    Attendance: messages.Attendance,
    Challans: messages.Challans,
    Receipts: messages.Receipts,
    Exams: messages.Exams,
    Staff: messages.Staff,
    Roles: messages.Roles,
    Notices: messages.Notices,
    Forbidden: messages.Forbidden,
  };
  // The Urdu font variables are attached to Urdu pages only.
  const fonts = [
    geistSans,
    geistMono,
    notoNaskh,
    ...(locale === "ur" ? [notoNastaliq] : []),
  ]
    .map((font) => font.variable)
    .join(" ");

  return (
    <html
      lang={locale}
      dir={direction}
      className={`${fonts} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <NextIntlClientProvider messages={clientMessages}>
          <DirectionProvider direction={direction}>
            <QueryProvider>
              <TooltipProvider>{children}</TooltipProvider>
            </QueryProvider>
          </DirectionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
