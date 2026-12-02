"use client";

import { useEffect, useMemo, useState } from "react";
import { PredictionCard } from "@/site/components/PredictionCard";
import { RawJsonInspector } from "@/site/components/RawJsonInspector";
import {
  finnhubGet,
  FinnhubNewsItem,
  FinnhubProfile,
  FinnhubQuote,
  newsItemKey,
} from "@/lib/finnhubClient";
import { formatLyd, formatPct, formatUsd } from "@/site/lib/format";
import {
  getActivePredictions,
  usePlatformStore,
  WatchlistStock,
} from "@/store/usePlatformStore";

function companyNewsWindow() {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - 7);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  return { from: fmt(from), to: fmt(to) };
}

export function StockCard({
  stock,
  index = 0,
}: {
  stock: WatchlistStock;
  index?: number;
}) {
  const locale = usePlatformStore((s) => s.locale);
  const usdToLydRate = usePlatformStore((s) => s.usdToLydRate);
  const predictions = usePlatformStore((s) => s.predictions);
  const newsEnabled = usePlatformStore((s) => s.newsEnabled);
  const hiddenNewsIds = usePlatformStore((s) => s.hiddenNewsIds);

  const [quote, setQuote] = useState<FinnhubQuote | null>(null);
  const [profile, setProfile] = useState<FinnhubProfile | null>(null);
  const [companyNews, setCompanyNews] = useState<FinnhubNewsItem[]>([]);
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
    const { from, to } = companyNewsWindow();

    async function load() {
      setLoading(true);
      setError("");
      try {
        const [quoteData, profileData, newsData] = await Promise.all([
          finnhubGet<FinnhubQuote>("quote", { symbol: stock.symbol }),
          finnhubGet<FinnhubProfile>("stock/profile2", { symbol: stock.symbol }),
          finnhubGet<FinnhubNewsItem[]>("company-news", {
            symbol: stock.symbol,
            from,
            to,
          }),
        ]);
        if (cancelled) return;
        setQuote(quoteData);
        setProfile(profileData);
        setCompanyNews(Array.isArray(newsData) ? newsData.slice(0, 4) : []);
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

  return (
    <article
      className="fade-up space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)]"
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {profile?.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={String(profile.logo)}
              alt=""
              className="h-10 w-10 rounded-xl border border-[var(--border)] bg-white object-contain p-1"
            />
          ) : null}
          <div>
            <p
              dir="ltr"
              className="text-xl font-extrabold tracking-wide text-[var(--accent)] tabular-nums"
            >
              {stock.symbol}
            </p>
            <p className="font-semibold">
              {locale === "en" ? stock.nameEn : stock.nameAr}
            </p>
            {profile?.finnhubIndustry ? (
              <p className="text-xs text-[var(--muted)]">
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
        <p className="text-sm text-[var(--muted)]">
          {locale === "ar" ? "جارٍ تحميل بيانات Finnhub..." : "Loading Finnhub data..."}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-xl bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">
          {error}
        </p>
      ) : null}

      {quote ? (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(quote).map(([key, value]) => (
            <div
              key={key}
              className="rounded-2xl border border-[var(--border)] bg-[var(--background)] px-3 py-2"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
                {key}
              </p>
              <p dir="ltr" className="mt-1 text-sm font-bold tabular-nums">
                {typeof value === "number" ? value.toFixed(4) : String(value ?? "—")}
              </p>
              {key === "c" || key === "h" || key === "l" || key === "o" || key === "pc" ? (
                <p className="text-xs tabular-nums text-[var(--muted)]">
                  {formatLyd(Number(value), usdToLydRate)}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      {relatedNotes.length > 0 ? (
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-[var(--secondary)]">
            {locale === "ar" ? "ملاحظات مرتبطة" : "Attached notes"}
          </h4>
          {relatedNotes.map((note) => (
            <PredictionCard key={note.id} item={note} />
          ))}
        </div>
      ) : null}

      {newsEnabled
        ? companyNews
            .filter((item) => !hiddenNewsIds.includes(newsItemKey(item)))
            .slice(0, 4).length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-bold">
                {locale === "ar" ? "أخبار الشركة" : "Company news"}
              </h4>
              <div className="grid gap-2">
                {companyNews
                  .filter((item) => !hiddenNewsIds.includes(newsItemKey(item)))
                  .slice(0, 4)
                  .map((item, i) => (
                    <a
                      key={`${newsItemKey(item)}-${i}`}
                      href={item.url || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-2xl border border-[var(--border)] bg-[var(--background)] px-3 py-3 transition hover:border-[var(--accent)]"
                    >
                      <p className="text-sm font-semibold leading-6">
                        {item.headline || "—"}
                      </p>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {item.source || "Finnhub"}
                      </p>
                    </a>
                  ))}
              </div>
            </div>
          )
        : null}

      <div className="space-y-2">
        <RawJsonInspector
          title={`/quote?symbol=${stock.symbol}`}
          data={quote}
          locale={locale}
        />
        <RawJsonInspector
          title={`/stock/profile2?symbol=${stock.symbol}`}
          data={profile}
          locale={locale}
        />
        <RawJsonInspector
          title={`/company-news?symbol=${stock.symbol}`}
          data={companyNews}
          locale={locale}
        />
      </div>
    </article>
  );
}
