import type { ReactNode } from "react";

import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { siteConfig } from "@/config/site";

// App shell for logged-in users. The auth guard goes here once hazri-api
// exposes a session endpoint. Role sections (admin, teacher, parent) will be
// added as sibling folders next to dashboard.
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b px-6 py-3">
        <span className="font-semibold">{siteConfig.name}</span>
        <LanguageSwitcher />
      </header>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
