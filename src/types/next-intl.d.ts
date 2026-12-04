import type en from "../../messages/en.json";
import type { routing } from "@/i18n/routing";

// Makes translation keys and locales type-checked across the app.
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof en;
  }
}
