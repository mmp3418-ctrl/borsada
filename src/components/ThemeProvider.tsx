"use client";

import { useEffect } from "react";
import {
  subscribePlatformStorageSync,
  usePlatformStore,
} from "@/store/usePlatformStore";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = usePlatformStore((s) => s.theme);
  const locale = usePlatformStore((s) => s.locale);

  useEffect(() => {
    return subscribePlatformStorageSync();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.dataset.theme = theme;
    root.lang = locale;
    root.dir = locale === "ar" ? "rtl" : "ltr";
  }, [theme, locale]);

  return <>{children}</>;
}
