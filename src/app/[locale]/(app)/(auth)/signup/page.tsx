import { SignupForm } from "@/features/(app)/auth";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

// Sign-up pages stay out of search results.
export function generateMetadata({ params }: PageProps<"/[locale]/signup">) {
  return buildMetadata(params, "/signup", "signup", {
    index: false,
    follow: true,
  });
}

export default async function SignupPage({
  params,
}: PageProps<"/[locale]/signup">) {
  await resolvePageLocale(params);
  return <SignupForm />;
}
