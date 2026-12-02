"use client";

import { useEffect, useState } from "react";
import { Newspaper } from "lucide-react";
import { RawJsonInspector } from "@/site/components/RawJsonInspector";
import {
  finnhubGet,
  FinnhubNewsItem,
  newsItemKey,
} from "@/lib/finnhubClient";
import { formatUnixDate } from "@/site/lib/format";
import { usePlatformStore } from "@/store/usePlatformStore";

export function MarketNews() {
  const locale = usePlatformStore((s) => s.locale);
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
        if (!cancelled) setNews(Array.isArray(data) ? data.slice(0, 24) : []);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load news");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [newsEnabled]);

  if (!newsEnabled) return null;

  const visibleNews = news.filter(
    (item) => !hiddenNewsIds.includes(newsItemKey(item))
  );

  return (
    <section className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div className="flex items-center gap-2">
          <Newspaper className="text-[var(--accent)]" size={22} />
          <h2 className="text-2xl font-bold">
            {locale === "ar" ? "أخبار السوق العامة" : "General market news"}
          </h2>
        </div>
        <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold tabular-nums text-[var(--accent)]">
          {visibleNews.length}
        </span>
      </div>

      {loading ? (
        <p className="text-sm text-[var(--muted)]">
          {locale === "ar" ? "جارٍ التحميل..." : "Loading..."}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-2xl bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]">
          {error}
        </p>
      ) : null}

      <div className="grid gap-3 md:grid-cols-2">
        {visibleNews.map((item, index) => (
          <a
            key={`${newsItemKey(item)}-${index}`}
            href={item.url || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)] transition hover:border-[var(--accent)]"
          >
            <p className="font-semibold leading-7">{item.headline || "—"}</p>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--muted)]">
              {item.summary || ""}
            </p>
            <p className="mt-3 text-xs text-[var(--muted)]">
              {item.source || "Finnhub"} · {formatUnixDate(item.datetime, locale)}
            </p>
          </a>
        ))}
      </div>

      <RawJsonInspector
        title="/news?category=general"
        data={visibleNews}
        locale={locale}
      />
    </section>
  );
}
