"use client";

import { useEffect, useMemo, useState } from "react";
import { PredictionCard } from "@/site/components/PredictionCard";
import {
  finnhubGet,
  FinnhubProfile,
  FinnhubQuote,
} from "@/lib/finnhubClient";
import { formatLyd, formatPct, formatUsd } from "@/site/lib/format";
import { t } from "@/lib/i18n";
import {
  getActivePredictions,
  usePlatformStore,
  WatchlistStock,
} from "@/store/usePlatformStore";

type QuoteStat = {
  key: string;
  labelAr: string;
  labelEn: string;
  value: number | undefined;
  showLyd?: boolean;
  isPct?: boolean;
};

export function StockCard({
  stock,
  index = 0,
}: {
  stock: WatchlistStock;
  index?: number;
}) {
  const locale = usePlatformStore((s) => s.locale);
  const copy = t(locale);
  const usdToLydRate = usePlatformStore((s) => s.usdToLydRate);
  const predictions = usePlatformStore((s) => s.predictions);

  const [quote, setQuote] = useState<FinnhubQuote | null>(null);
  const [profile, setProfile] = useState<FinnhubProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const relatedNotes = useMemo(
    () =>
      getActivePredictions(predictions).filter(
        (item) => item.symbol.toUpperCase() === stock.symbol.toUpperCase()
      ),
    [predictions, stock.symbol]
  );

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const [quoteData, profileData] = await Promise.all([
          finnhubGet<FinnhubQuote>("quote", { symbol: stock.symbol }),
          finnhubGet<FinnhubProfile>("stock/profile2", { symbol: stock.symbol }),
        ]);
        if (cancelled) return;
        setQuote(quoteData);
        setProfile(profileData);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [stock.symbol]);

  const changePositive = Number(quote?.d ?? 0) >= 0;

  const stats: QuoteStat[] = quote
    ? [
        {
          key: "o",
          labelAr: "الافتتاح",
          labelEn: "Open",
          value: quote.o,
          showLyd: true,
        },
        {
          key: "h",
          labelAr: "أعلى سعر",
          labelEn: "High",
          value: quote.h,
          showLyd: true,
        },
        {
          key: "l",
          labelAr: "أدنى سعر",
          labelEn: "Low",
          value: quote.l,
          showLyd: true,
        },
        {
          key: "pc",
          labelAr: "إغلاق سابق",
          labelEn: "Prev close",
          value: quote.pc,
          showLyd: true,
        },
        {
          key: "d",
          labelAr: "التغيّر",
          labelEn: "Change",
          value: quote.d,
          showLyd: true,
        },
        {
          key: "dp",
          labelAr: "نسبة التغيّر",
          labelEn: "Change %",
          value: quote.dp,
          isPct: true,
        },
      ]
    : [];

  return (
    <article
      className="fade-up flex h-full flex-col gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)] sm:p-6"
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          {profile?.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={String(profile.logo)}
              alt=""
              className="h-11 w-11 rounded-2xl border border-[var(--border)] bg-white object-contain p-1"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-sm font-extrabold text-[var(--accent)]">
              {stock.symbol.slice(0, 2)}
            </div>
          )}
          <div className="min-w-0">
            <p
              dir="ltr"
              className="text-xl font-extrabold tracking-wide text-[var(--accent)] tabular-nums"
            >
              {stock.symbol}
            </p>
            <p className="truncate font-semibold">
              {locale === "en" ? stock.nameEn : stock.nameAr}
            </p>
            {profile?.finnhubIndustry ? (
              <p className="truncate text-xs text-[var(--muted)]">
                {String(profile.finnhubIndustry)}
              </p>
            ) : null}
          </div>
        </div>

        <div className="text-end" dir="ltr">
          <p className="text-2xl font-extrabold tabular-nums text-[var(--foreground)]">
            {formatUsd(quote?.c)}
          </p>
          <p className="text-sm tabular-nums text-[var(--muted)]">
            {formatLyd(quote?.c, usdToLydRate)}
          </p>
          <p
            className={`text-sm font-bold tabular-nums ${
              changePositive ? "text-[var(--success)]" : "text-[var(--danger)]"
            }`}
          >
            {formatUsd(quote?.d)} ({formatPct(quote?.dp)})
          </p>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-[var(--muted)]">{copy.loadingFinnhub}</p>
      ) : null}
      {error ? (
        <p className="rounded-2xl bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">
          {error}
        </p>
      ) : null}

      {stats.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {stats.map((stat) => (
            <div
              key={stat.key}
              className="rounded-2xl border border-[var(--border)] bg-[var(--background)] px-3 py-3"
            >
              <p className="text-xs font-semibold text-[var(--muted)]">
                {locale === "ar" ? stat.labelAr : stat.labelEn}
              </p>
              <p dir="ltr" className="mt-1 text-sm font-bold tabular-nums">
                {stat.isPct ? formatPct(stat.value) : formatUsd(stat.value)}
              </p>
              {stat.showLyd && !stat.isPct ? (
                <p className="text-xs tabular-nums text-[var(--muted)]">
                  {formatLyd(stat.value, usdToLydRate)}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      {relatedNotes.length > 0 ? (
        <div className="mt-auto space-y-3 border-t border-[var(--border)] pt-4">
          <h4 className="text-sm font-bold text-[var(--secondary)]">
            {locale === "ar" ? "التحليلات والملاحظات" : "Analysis & notes"}
          </h4>
          <div className="space-y-3">
            {relatedNotes.map((note) => (
              <PredictionCard key={note.id} item={note} compact />
            ))}
          </div>
        </div>
      ) : null}
    </article>
  );
}
