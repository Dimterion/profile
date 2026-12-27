import "./globals.css";
import { ThemeInitializer } from "@/components/ThemeInitializer";
import { GlobalNotFound } from "@/components/GlobalNotFound";

export default function NotFoundPage() {
  return (
    <>
      <ThemeInitializer />
      <GlobalNotFound />
    </>
  );
}
