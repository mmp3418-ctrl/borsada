"use client";

import { useEffect, useState } from "react";
import { Newspaper } from "lucide-react";
import {
  finnhubGet,
  FinnhubNewsItem,
  newsItemKey,
} from "@/lib/finnhubClient";
import { formatUnixDate } from "@/site/lib/format";
import { t } from "@/lib/i18n";
import { usePlatformStore } from "@/store/usePlatformStore";

export function MarketNews() {
  const locale = usePlatformStore((s) => s.locale);
  const copy = t(locale);
  const newsEnabled = usePlatformStore((s) => s.newsEnabled);
  const hiddenNewsIds = usePlatformStore((s) => s.hiddenNewsIds);
  const [news, setNews] = useState<FinnhubNewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!newsEnabled) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await finnhubGet<FinnhubNewsItem[]>("news", {
          category: "general",
        });
        if (!cancelled) setNews(Array.isArray(data) ? data.slice(0, 18) : []);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : copy.fetchError);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [newsEnabled, copy.fetchError]);

  if (!newsEnabled) return null;

  const visibleNews = news.filter(
    (item) => !hiddenNewsIds.includes(newsItemKey(item))
  );

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-2">
          <Newspaper className="text-[var(--accent)]" size={22} />
          <h2 className="text-2xl font-bold">{copy.generalNews}</h2>
        </div>
        <span className="rounded-2xl bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold tabular-nums text-[var(--accent)]">
          {visibleNews.length}
        </span>
      </div>

      {loading ? (
        <p className="text-sm text-[var(--muted)]">{copy.loading}</p>
      ) : null}
      {error ? (
        <p className="rounded-2xl bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]">
          {error}
        </p>
      ) : null}

      {!loading && !error && visibleNews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-12 text-center text-[var(--muted)]">
          {locale === "ar" ? "لا توجد أخبار ظاهرة حالياً" : "No visible news right now"}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleNews.map((item, index) => (
            <a
              key={`${newsItemKey(item)}-${index}`}
              href={item.url || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-full flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)] transition hover:border-[var(--accent)]"
            >
              <p className="font-semibold leading-7">
                {item.headline || "—"}
              </p>
              {item.summary ? (
                <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-[var(--muted)]">
                  {item.summary}
                </p>
              ) : null}
              <p className="mt-4 text-xs text-[var(--muted)]">
                {item.source || "Finnhub"} ·{" "}
                {formatUnixDate(item.datetime, locale)}
              </p>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
