import type { ReactNode } from "react";
import "./globals.css";

const themeScript = `
(function () {
  try {
    var storedTheme = localStorage.getItem("theme");
    var systemPrefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;

    var isDarkMode =
      storedTheme === "dark" ||
      (storedTheme === null && systemPrefersDark);

    document.documentElement.classList.toggle("dark", isDarkMode);
  } catch (error) {
    // localStorage can be unavailable in some privacy modes.
  }
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="scroll-smooth"
      data-scroll-behavior="smooth"
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>

      <body className="min-h-screen bg-white text-neutral-900 antialiased dark:bg-neutral-950 dark:text-neutral-100">
        {children}
      </body>
    </html>
  );
}
