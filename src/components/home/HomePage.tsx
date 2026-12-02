"use client";

import { ExternalLink, NotebookPen, TrendingUp } from "lucide-react";
import Link from "next/link";
import { LocaleToggle } from "@/components/LocaleToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { t } from "@/lib/i18n";
import {
  getActivePredictions,
  getActiveWatchlist,
  isGeneralPrediction,
  localizedPlatformName,
  localizedSubtitle,
  SignalDirection,
  usePlatformStore,
} from "@/store/usePlatformStore";

function signalClass(signal: SignalDirection) {
  if (signal === "buy") return "bg-[var(--success-soft)] text-[var(--success)]";
  if (signal === "sell") return "bg-[var(--danger-soft)] text-[var(--danger)]";
  return "bg-[var(--secondary-soft)] text-[var(--secondary)]";
}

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

  const signalLabels: Record<SignalDirection, string> = {
    buy: copy.buy,
    sell: copy.sell,
    watch: copy.watch,
  };

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--background)_88%,transparent)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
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
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-semibold transition hover:bg-[var(--surface-hover)]"
            >
              {copy.dashboard}
              <ExternalLink size={14} />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <section className="fade-up mb-10 overflow-hidden rounded-[1.6rem] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--card-shadow)] sm:p-10">
          <p className="mb-3 text-sm font-semibold text-[var(--secondary)]">
            {locale === "ar" ? "منصة ليبية للأسواق العالمية" : "Libyan global markets platform"}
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

        <section className="mb-12 space-y-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">{copy.watchlistTitle}</h2>
            </div>
            <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold tabular-nums text-[var(--accent)]">
              {activeStocks.length} {copy.stocksCount}
            </span>
          </div>

          {activeStocks.length === 0 ? (
            <div className="rounded-[1.2rem] border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-14 text-center text-[var(--muted)]">
              {copy.emptyWatchlist}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {activeStocks.map((stock, index) => (
                <article
                  key={stock.id}
                  className="fade-up rounded-[1.1rem] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)]"
                  style={{ animationDelay: `${index * 40}ms` }}
                >
                  <p
                    dir="ltr"
                    className="text-lg font-extrabold tracking-wide text-[var(--accent)] tabular-nums"
                  >
                    {stock.symbol}
                  </p>
                  <p className="mt-1 text-sm font-semibold">
                    {locale === "en" ? stock.nameEn : stock.nameAr}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-5">
          <div className="flex items-end justify-between gap-3">
            <div className="flex items-center gap-2">
              <NotebookPen className="text-[var(--secondary)]" size={22} />
              <h2 className="text-2xl font-bold">{copy.predictionsList}</h2>
            </div>
            <span className="rounded-full bg-[var(--secondary-soft)] px-3 py-1 text-xs font-bold tabular-nums text-[var(--secondary)]">
              {activeNotes.length} {copy.notesCount}
            </span>
          </div>

          {activeNotes.length === 0 ? (
            <div className="rounded-[1.2rem] border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-14 text-center text-[var(--muted)]">
              {copy.noNotes}
            </div>
          ) : (
            <div className="space-y-4">
              {activeNotes.map((item, index) => (
                <article
                  key={item.id}
                  className="fade-up rounded-[1.2rem] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)]"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      dir="ltr"
                      className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 text-sm font-extrabold text-[var(--accent)] tabular-nums"
                    >
                      {isGeneralPrediction(item.symbol)
                        ? copy.generalNote
                        : item.symbol}
                    </span>
                    <h3 className="font-bold">
                      {locale === "en" ? item.nameEn : item.nameAr}
                    </h3>
                    <span
                      className={`rounded-lg px-2 py-0.5 text-xs font-semibold ${signalClass(item.signal)}`}
                    >
                      {signalLabels[item.signal]}
                    </span>
                  </div>
                  <div
                    dir="ltr"
                    className="mt-3 flex flex-wrap gap-4 text-sm tabular-nums text-[var(--muted)]"
                  >
                    <span>Entry ${item.entryPrice.toFixed(2)}</span>
                    <span>Target ${item.targetPrice.toFixed(2)}</span>
                    <span>SL ${item.stopLoss.toFixed(2)}</span>
                  </div>
                  <p className="mt-4 whitespace-pre-wrap text-sm leading-7">
                    {locale === "en" ? item.noteEn : item.noteAr}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-[var(--border)] py-8 text-center text-sm text-[var(--muted)]">
        © 2026 {platformName}
      </footer>
    </div>
  );
}
