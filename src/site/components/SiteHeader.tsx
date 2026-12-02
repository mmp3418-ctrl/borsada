"use client";

import { TrendingUp } from "lucide-react";
import { LocaleToggle } from "@/site/components/LocaleToggle";
import { ThemeToggle } from "@/site/components/ThemeToggle";
import {
  localizedPlatformName,
  usePlatformStore,
} from "@/store/usePlatformStore";

export function SiteHeader() {
  const locale = usePlatformStore((s) => s.locale);
  const platformName = usePlatformStore((s) =>
    localizedPlatformName({
      locale: s.locale,
      platformNameAr: s.platformNameAr,
      platformNameEn: s.platformNameEn,
    })
  );

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--background)_88%,transparent)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <TrendingUp size={20} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-lg font-extrabold tracking-tight">
              {platformName}
            </p>
            <p className="text-xs text-[var(--muted)]">
              {locale === "ar" ? "أسهم عالمية مباشرة" : "Live global stocks"}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <LocaleToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
