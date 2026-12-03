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

    const sectionElements = sections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => element !== null);

    if (sectionElements.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const intersectingSections = entries.filter(
          (entry) => entry.isIntersecting,
        );

        if (intersectingSections.length > 0) {
          setVisibleSection(intersectingSections[0].target.id);
        }
      },
      {
        rootMargin: "-96px 0px -55% 0px",
        threshold: 0,
      },
    );

    sectionElements.forEach((sectionElement) => {
      observer.observe(sectionElement);
    });

    return () => {
      observer.disconnect();
    };
  }, [isHomePage]);

  return (
    <nav className={className} aria-label={t("home")}>
      <ul className="flex items-center gap-4 sm:gap-6">
        {sections.map((section) => {
          const isActive = activeSection === section.id;

          return (
            <li key={section.id}>
              <Link
                href={`/#${section.id}`}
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
