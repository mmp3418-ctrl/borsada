"use client";

import { Moon, Sun } from "lucide-react";
import { usePlatformStore } from "@/store/usePlatformStore";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = usePlatformStore((s) => s.theme);
  const toggleTheme = usePlatformStore((s) => s.toggleTheme);
  const locale = usePlatformStore((s) => s.locale);

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        theme === "light"
          ? locale === "ar"
            ? "تفعيل الوضع الداكن"
            : "Enable dark mode"
          : locale === "ar"
            ? "تفعيل الوضع الفاتح"
            : "Enable light mode"
      }
      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] transition hover:bg-[var(--surface-hover)] ${className}`}
    >
      {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}
