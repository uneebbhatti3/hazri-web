import createMiddleware from "next-intl/middleware";

import { routing } from "@/i18n/routing";

// Next.js 16 renamed "middleware" to "proxy". Locale detection and
// redirects live here. Auth redirects will be added alongside later, but the
// API must remain the real authority on who can see what.
export default createMiddleware(routing);

export const config = {
  // Skip API routes, Next internals and any file with an extension.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
