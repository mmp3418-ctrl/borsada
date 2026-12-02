"use client";

import { useEffect } from "react";
import {
  hydrateFromSupabase,
  subscribeSupabasePlatformSync,
} from "@/lib/platformSync";
import {
  subscribePlatformStorageSync,
  usePlatformStore,
} from "@/store/usePlatformStore";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = usePlatformStore((s) => s.theme);
  const locale = usePlatformStore((s) => s.locale);
  const hasHydrated = usePlatformStore((s) => s._hasHydrated);

  useEffect(() => {
    return subscribePlatformStorageSync();
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;
    void hydrateFromSupabase();
    return subscribeSupabasePlatformSync();
  }, [hasHydrated]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.dataset.theme = theme;
    root.lang = locale;
    root.dir = locale === "ar" ? "rtl" : "ltr";
  }, [theme, locale]);

  return <>{children}</>;
}
