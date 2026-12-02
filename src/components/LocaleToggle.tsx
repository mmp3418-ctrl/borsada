"use client";

import { usePlatformStore } from "@/store/usePlatformStore";

export function LocaleToggle({ className = "" }: { className?: string }) {
  const locale = usePlatformStore((s) => s.locale);
  const setLocale = usePlatformStore((s) => s.setLocale);

  return (
    <div
      className={`inline-flex h-10 items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1 ${className}`}
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => setLocale("ar")}
        className={`rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition ${
          locale === "ar"
            ? "bg-[var(--accent)] text-white"
            : "text-[var(--muted)] hover:text-[var(--foreground)]"
        }`}
      >
        ع
      </button>
      <button
        type="button"
        onClick={() => setLocale("en")}
        className={`rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition ${
          locale === "en"
            ? "bg-[var(--secondary)] text-white"
            : "text-[var(--muted)] hover:text-[var(--foreground)]"
        }`}
      >
        EN
      </button>
    </div>
  );
}
