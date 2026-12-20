"use client";

import { useTranslations } from "next-intl";

export function ThemeToggle() {
  const t = useTranslations("Navigation");

  function toggleTheme() {
    const rootElement = document.documentElement;
    const isDarkMode = rootElement.classList.contains("dark");
    const nextIsDarkMode = !isDarkMode;

    rootElement.classList.add("theme-changing");
    rootElement.classList.toggle("dark", nextIsDarkMode);

    try {
      localStorage.setItem("theme", nextIsDarkMode ? "dark" : "light");
    } catch {
      console.log("Local storage unavailable.");
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        rootElement.classList.remove("theme-changing");
      });
    });

    rootElement.classList.toggle("dark", nextIsDarkMode);

    try {
      localStorage.setItem("theme", nextIsDarkMode ? "dark" : "light");
    } catch {
      console.log("Local storage unavailable.");
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={t("toggleTheme")}
      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-neutral-300 text-neutral-600 transition-colors hover:border-neutral-500 hover:text-neutral-900 dark:border-neutral-700 dark:text-neutral-400 dark:hover:border-neutral-500 dark:hover:text-neutral-100"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="block h-4 w-4 dark:hidden"
        aria-hidden="true"
      >
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      </svg>

      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="hidden h-4 w-4 dark:block"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="m4.93 4.93 1.41 1.41" />
        <path d="m17.66 17.66 1.41 1.41" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="m6.34 17.66-1.41 1.41" />
        <path d="m19.07 4.93-1.41 1.41" />
      </svg>
    </button>
  );
}
