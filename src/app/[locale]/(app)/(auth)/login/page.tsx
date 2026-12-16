import { Suspense } from "react";

import { LoginForm } from "@/features/(app)/auth";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

// Sign-in pages stay out of search results.
export function generateMetadata({ params }: PageProps<"/[locale]/login">) {
  return buildMetadata(params, "/login", "login", {
    index: false,
    follow: true,
  });
}

export default async function LoginPage({
  params,
}: PageProps<"/[locale]/login">) {
  await resolvePageLocale(params);

  // LoginForm reads ?error= from Google.
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
