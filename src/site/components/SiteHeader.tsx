"use client";

import { ExternalLink, TrendingUp } from "lucide-react";
import Link from "next/link";
import { LocaleToggle } from "@/site/components/LocaleToggle";
import { ThemeToggle } from "@/site/components/ThemeToggle";
import { t } from "@/lib/i18n";
import {
  localizedPlatformName,
  usePlatformStore,
} from "@/store/usePlatformStore";

export function SiteHeader() {
  const locale = usePlatformStore((s) => s.locale);
  const copy = t(locale);
  const platformName = usePlatformStore((s) =>
    localizedPlatformName({
      locale: s.locale,
      platformNameAr: s.platformNameAr,
      platformNameEn: s.platformNameEn,
    })
  );

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--background)_88%,transparent)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <TrendingUp size={20} />
          </div>
          <div>
            <p className="text-lg font-extrabold tracking-tight">{platformName}</p>
            <p className="text-xs text-[var(--muted)]">
              {locale === "ar" ? "أسهم عالمية مباشرة" : "Live global stocks"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <LocaleToggle />
          <ThemeToggle />
          <Link
            href="/admin"
            className="inline-flex h-10 items-center gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-semibold transition hover:bg-[var(--surface-hover)]"
          >
            {copy.dashboard}
            <ExternalLink size={14} />
          </Link>
        </div>
      </div>
    </header>
  );
}
