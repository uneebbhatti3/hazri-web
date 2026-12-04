import { createNavigation } from "next-intl/navigation";

import { routing } from "./routing";

// Locale-aware replacements for next/link and next/navigation helpers.
// Always import Link, useRouter, usePathname and redirect from here.
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
