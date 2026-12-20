import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { routing } from "@/i18n/routing";
import { ThemeInitializer } from "@/components/ThemeInitializer";
import "../globals.css";

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{
    locale: string;
  }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({
    locale,
  }));
}

export const metadata: Metadata = {
  metadataBase: "https://dimterion.com",
  title: {
    default: "Dmitrii | Developer",
    template: "%s | Dmitrii",
  },
  description:
    "Personal website of Dmitrii, a developer and technical consultant building web applications with React, TypeScript, and Next.js.",
  openGraph: {
    type: "website",
    siteName: "Dmitrii",
    title: "Dmitrii | Developer",
    description:
      "Personal website of Dmitrii, a developer and technical consultant building web applications with React, TypeScript, and Next.js.",
    url: "https://dimterion.com",
  },
};

export const instant = false;

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className="scroll-smooth"
      data-scroll-behavior="smooth"
    >
      <body className="min-h-screen bg-white text-neutral-900 antialiased dark:bg-neutral-950 dark:text-neutral-100">
        <ThemeInitializer />
        <NextIntlClientProvider>
          <SiteHeader />
          <main id="top" className="mx-auto max-w-3xl px-6 py-16">
            {children}
          </main>
          <SiteFooter />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
