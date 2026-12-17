import { HomeLink } from "@/components/HomeLink";
import { HeaderNavigation } from "@/components/HeaderNavigation";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";

export async function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white/80 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/80">
      <div className="mx-auto max-w-3xl px-6 py-4">
        <div className="flex items-center justify-between">
          <HomeLink />

          <div className="flex items-center gap-4">
            <HeaderNavigation className="hidden sm:block" />

            <div className="flex items-center gap-2">
              <ThemeToggle />
              <LocaleSwitcher />
            </div>
          </div>
        </div>

        <HeaderNavigation className="mt-3 flex justify-center sm:hidden" />
      </div>
    </header>
  );
}
