"use client";

import { NotebookPen } from "lucide-react";
import { MarketNews } from "@/site/components/MarketNews";
import { PredictionCard } from "@/site/components/PredictionCard";
import { SiteHeader } from "@/site/components/SiteHeader";
import { StockCard } from "@/site/components/StockCard";
import { t } from "@/lib/i18n";
import {
  getActivePredictions,
  getActiveWatchlist,
  isGeneralPrediction,
  localizedPlatformName,
  localizedSubtitle,
  usePlatformStore,
} from "@/store/usePlatformStore";

export function HomePage() {
  const locale = usePlatformStore((s) => s.locale);
  const copy = t(locale);
  const platformName = usePlatformStore((s) =>
    localizedPlatformName({
      locale: s.locale,
      platformNameAr: s.platformNameAr,
      platformNameEn: s.platformNameEn,
    })
  );
  const subtitle = usePlatformStore((s) =>
    localizedSubtitle({
      locale: s.locale,
      subtitleAr: s.subtitleAr,
      subtitleEn: s.subtitleEn,
    })
  );
  const usdToLydRate = usePlatformStore((s) => s.usdToLydRate);
  const watchlist = usePlatformStore((s) => s.watchlist);
  const predictions = usePlatformStore((s) => s.predictions);

  const activeStocks = getActiveWatchlist(watchlist);
  const activeNotes = getActivePredictions(predictions);
  const generalNotes = activeNotes.filter((item) =>
    isGeneralPrediction(item.symbol)
  );

  return (
    <div className="min-h-dvh">
      <SiteHeader />

      <main className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 sm:py-14">
        <section className="fade-up overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--card-shadow)] sm:p-10">
          <p className="mb-3 text-sm font-semibold text-[var(--secondary)]">
            {locale === "ar"
              ? "منصة ليبية للأسواق العالمية"
              : "Libyan global markets platform"}
          </p>
          <h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            {platformName}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-[var(--muted)] sm:text-lg">
            {subtitle}
          </p>
          <div className="mt-8 inline-flex flex-col gap-1 rounded-2xl border border-[var(--border)] bg-[var(--background)] px-5 py-4">
            <span className="text-xs font-semibold text-[var(--muted)]">
              {copy.usdRate}
            </span>
            <span className="text-2xl font-extrabold tabular-nums text-[var(--accent)]">
              1 USD = {usdToLydRate.toFixed(2)} LYD
            </span>
          </div>
        </section>

        <section className="space-y-5">
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-2xl font-bold">{copy.watchlistTitle}</h2>
            <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold tabular-nums text-[var(--accent)]">
              {activeStocks.length} {copy.stocksCount}
            </span>
          </div>

          {activeStocks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-14 text-center text-[var(--muted)]">
              {copy.emptyWatchlist}
            </div>
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">
              {activeStocks.map((stock, index) => (
                <StockCard key={stock.id} stock={stock} index={index} />
              ))}
            </div>
          )}
        </section>

        {generalNotes.length > 0 ? (
          <section className="space-y-5">
            <div className="flex items-center gap-2">
              <NotebookPen className="text-[var(--secondary)]" size={22} />
              <h2 className="text-2xl font-bold">{copy.generalNote}</h2>
            </div>
            <div className="grid gap-4">
              {generalNotes.map((item) => (
                <PredictionCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        ) : null}

        <MarketNews />
      </main>

      <footer className="border-t border-[var(--border)] py-8 text-center text-sm text-[var(--muted)]">
        © 2026 {platformName}
      </footer>
    </div>
  );
}
