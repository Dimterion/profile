import { Suspense } from "react";
import { HomeContent } from "./home-content";

type HomePageProps = {
  params: Promise<{
    locale: string;
  }>;
};

export default function HomePage({ params }: HomePageProps) {
  return (
    <Suspense fallback={null}>
      <HomeContent params={params} />
    </Suspense>
  );
}
