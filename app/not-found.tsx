import { ThemeInitializer } from "@/components/ThemeInitializer";
import { GlobalNotFound } from "@/components/GlobalNotFound";
import "./globals.css";

export default function NotFoundPage() {
  return (
    <>
      <ThemeInitializer />
      <GlobalNotFound />
    </>
  );
}
