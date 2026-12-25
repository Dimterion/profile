"use client";

import { useLayoutEffect } from "react";

export function ThemeInitializer() {
  useLayoutEffect(() => {
    const root = document.documentElement;

    if (root.dataset.themeInitialized === "true") {
      return;
    }

    let storedTheme: string | null = null;

    try {
      storedTheme = localStorage.getItem("theme");
    } catch {
      // Use the system preference when local storage is unavailable.
    }

    const isDark =
      storedTheme === "dark" ||
      (storedTheme === null &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);

    root.classList.toggle("dark", isDark);
    root.classList.add("theme-changing");
    root.classList.toggle("dark", isDark);
    root.dataset.themeInitialized = "true";

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root.classList.remove("theme-changing");
      });
    });
    root.dataset.themeInitialized = "true";
  }, []);

  return null;
}
