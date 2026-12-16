import { Logo } from "@/components/shared/logo";
import { HeroDevices } from "@/features/marketing";
import { Link } from "@/i18n/navigation";
import { resolvePageLocale } from "@/i18n/page";

// shadcn login-02 / signup-02 split layout: the form on one side, the product
// on the other. No session guard here.
export default async function AuthLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  // The mockups are translated; keep the pages static.
  await resolvePageLocale(params);

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center md:justify-start">
          <Link href="/">
            <Logo />
          </Link>
        </div>
        <main className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">{children}</div>
        </main>
      </div>
      <div
        aria-hidden="true"
        className="bg-muted relative hidden items-center overflow-hidden ps-20 pe-10 lg:flex"
      >
        <HeroDevices />
      </div>
    </div>
  );
}
