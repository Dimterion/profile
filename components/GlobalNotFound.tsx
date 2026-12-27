"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const messages = {
  en: {
    title: "Page not found",
    description: "The page you’re looking for doesn’t exist or may have moved.",
    home: "Back to homepage",
  },
  fr: {
    title: "Page introuvable",
    description: "La page recherchée n’existe pas ou a peut-être été déplacée.",
    home: "Retour à l’accueil",
  },
};

export function GlobalNotFound() {
  const pathname = usePathname() ?? "/";
  const locale = pathname.split("/")[1] === "fr" ? "fr" : "en";
  const text = messages[locale];

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-semibold text-neutral-500">404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
        {text.title}
      </h1>
      <p className="mt-4 max-w-prose text-neutral-600 dark:text-neutral-400">
        {text.description}
      </p>
      <Link
        href={`/${locale}`}
        className="mt-8 rounded-md border border-neutral-300 px-5 py-2.5 text-sm font-medium text-neutral-900 transition-colors hover:border-neutral-500 dark:border-neutral-700 dark:text-neutral-100 dark:hover:border-neutral-500"
      >
        {text.home}
      </Link>
    </main>
  );
}
