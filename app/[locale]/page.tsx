import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { getLocalizedAlternates } from "@/i18n/metadata";
import { HomeContent } from "./home-content";

type HomePageProps = {
  params: Promise<{
    locale: string;
  }>;
};

export async function generateMetadata({
  params,
}: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "HomePage" });
  const description = t("introduction");

  return {
    description,
    alternates: getLocalizedAlternates(locale, ""),
    openGraph: {
      description,
      url: `/${locale}`,
    },
  };
}

export default function HomePage({ params }: HomePageProps) {
  return (
    <Suspense fallback={null}>
      <HomeContent params={params} />
    </Suspense>
  );
}
