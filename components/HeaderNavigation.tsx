"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const sections = [
  {
    id: "projects",
    translationKey: "projects",
  },
  {
    id: "posts",
    translationKey: "posts",
  },
  {
    id: "contact",
    translationKey: "contact",
  },
];

type HeaderNavigationProps = {
  className?: string;
};

export function HeaderNavigation({ className }: HeaderNavigationProps) {
  const t = useTranslations("Navigation");
  const pathname = usePathname();
  const [visibleSection, setVisibleSection] = useState<string | null>(null);

  const isHomePage = pathname === "/";
  const activeSection = isHomePage ? visibleSection : null;

  useEffect(() => {
    if (!isHomePage) {
      return;
    }

    function updateVisibleSection() {
      if (window.scrollY <= 0) {
        setVisibleSection(null);
        return;
      }

      const triggerLine = window.innerHeight * 0.4;

      let nextVisibleSection: string | null = null;

      for (const section of sections) {
        const sectionElement = document.getElementById(section.id);

        if (!sectionElement) {
          continue;
        }

        const sectionRect = sectionElement.getBoundingClientRect();

        if (sectionRect.top <= triggerLine) {
          nextVisibleSection = section.id;
        } else {
          break;
        }
      }

      setVisibleSection(nextVisibleSection);
    }

    function handleHashChange() {
      const hash = window.location.hash.replace("#", "");

      if (sections.some((section) => section.id === hash)) {
        setVisibleSection(hash);
        return;
      }

      updateVisibleSection();
    }

    updateVisibleSection();

    window.addEventListener("scroll", updateVisibleSection, {
      passive: true,
    });

    window.addEventListener("resize", updateVisibleSection);
    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener("scroll", updateVisibleSection);
      window.removeEventListener("resize", updateVisibleSection);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, [isHomePage]);

  function handleSectionClick(
    event: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string,
  ) {
    if (!isHomePage) {
      return;
    }

    const sectionElement = document.getElementById(sectionId);

    if (!sectionElement) {
      return;
    }

    event.preventDefault();

    sectionElement.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    window.history.replaceState(null, "", `#${sectionId}`);

    setVisibleSection(sectionId);
  }

  return (
    <nav className={className} aria-label={t("home")}>
      <ul className="flex items-center gap-4 sm:gap-6">
        {sections.map((section) => {
          const isActive = activeSection === section.id;

          return (
            <li key={section.id}>
              <Link
                href={`/#${section.id}`}
                onClick={(event) => handleSectionClick(event, section.id)}
                aria-current={isActive ? "true" : undefined}
                className={`transition-colors ${
                  isActive
                    ? "text-neutral-900 dark:text-neutral-100"
                    : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                }`}
              >
                {t(section.translationKey)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
