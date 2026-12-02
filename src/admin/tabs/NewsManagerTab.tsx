"use client";

import { useEffect, useMemo, useState } from "react";
import { Newspaper } from "lucide-react";
import { ActiveToggle } from "@/admin/components/ActiveToggle";
import {
  finnhubGet,
  FinnhubNewsItem,
  newsItemKey,
} from "@/lib/finnhubClient";
import { t } from "@/lib/i18n";
import { getActiveWatchlist, usePlatformStore } from "@/store/usePlatformStore";

function companyNewsWindow() {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - 5);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  return { from: fmt(from), to: fmt(to) };
}

export function NewsManagerTab({
  onNotify,
}: {
  onNotify: (message: string, type?: "success" | "error") => void;
}) {
  const locale = usePlatformStore((s) => s.locale);
  const copy = t(locale);
  const newsEnabled = usePlatformStore((s) => s.newsEnabled);
  const setNewsEnabled = usePlatformStore((s) => s.setNewsEnabled);
  const hiddenNewsIds = usePlatformStore((s) => s.hiddenNewsIds);
  const toggleNewsItemHidden = usePlatformStore((s) => s.toggleNewsItemHidden);
  const watchlist = usePlatformStore((s) => s.watchlist);
  const activeSymbolsKey = useMemo(
    () =>
      getActiveWatchlist(watchlist)
        .map((s) => s.symbol)
        .slice(0, 6)
        .join(","),
    [watchlist]
  );
  const activeSymbols = useMemo(
    () => (activeSymbolsKey ? activeSymbolsKey.split(",") : []),
    [activeSymbolsKey]
  );

  const [generalNews, setGeneralNews] = useState<FinnhubNewsItem[]>([]);
  const [companyNews, setCompanyNews] = useState<FinnhubNewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const { from, to } = companyNewsWindow();
        const general = await finnhubGet<FinnhubNewsItem[]>("news", {
          category: "general",
        });
        const companyBatches = await Promise.all(
          activeSymbols.map((symbol) =>
            finnhubGet<FinnhubNewsItem[]>("company-news", {
              symbol,
              from,
              to,
            }).catch(() => [] as FinnhubNewsItem[])
          )
        );
        if (cancelled) return;
        setGeneralNews(Array.isArray(general) ? general.slice(0, 30) : []);
        setCompanyNews(
          companyBatches
            .flat()
            .filter(Boolean)
            .slice(0, 40)
        );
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
  }, [activeSymbols, copy.fetchError]);

  const renderNewsList = (items: FinnhubNewsItem[], title: string) => (
    <section className="space-y-3">
      <h3 className="text-lg font-bold">{title}</h3>
      <div className="space-y-3">
        {items.map((item, index) => {
          const key = newsItemKey(item);
          const hidden = hiddenNewsIds.includes(key);
          return (
            <article key={`${key}-${index}`} className="admin-card p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 space-y-2">
                  <a
                    href={item.url || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold leading-7 hover:text-[var(--accent)]"
                  >
                    {item.headline || "—"}
                  </a>
                  <p className="line-clamp-2 text-sm text-[var(--muted)]">
                    {item.summary || ""}
                  </p>
                  <p className="text-xs text-[var(--muted)]">
                    {item.source || "Finnhub"}
                    {item.related ? ` · ${item.related}` : ""}
                  </p>
                  <span
                    className={`inline-flex rounded-lg px-2 py-0.5 text-xs font-semibold ${
                      hidden
                        ? "bg-[var(--danger-soft)] text-[var(--danger)]"
                        : "bg-[var(--accent-soft)] text-[var(--accent)]"
                    }`}
                  >
                    {hidden ? copy.newsHidden : copy.newsVisible}
                  </span>
                </div>
                <button
                  type="button"
                  className={hidden ? "btn-primary" : "btn-secondary"}
                  onClick={() => {
                    toggleNewsItemHidden(key);
                    onNotify(
                      hidden ? copy.newsVisible : copy.newsHidden,
                      "success"
                    );
                  }}
                >
                  {hidden ? copy.showItem : copy.hideItem}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="space-y-6">
      <section className="admin-card fade-up space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Newspaper className="text-[var(--secondary)]" size={22} />
            <div>
              <h2 className="text-xl font-bold">{copy.newsMaster}</h2>
              <p className="text-sm text-[var(--muted)]">
                {newsEnabled ? copy.newsMasterOn : copy.newsMasterOff}
              </p>
            </div>
          </div>
          <ActiveToggle
            checked={newsEnabled}
            onChange={() => {
              setNewsEnabled(!newsEnabled);
              onNotify(
                !newsEnabled ? copy.newsMasterOn : copy.newsMasterOff,
                "success"
              );
            }}
            activeLabel={copy.newsMasterOn}
            inactiveLabel={copy.newsMasterOff}
          />
        </div>
      </section>

      {loading ? (
        <p className="text-sm text-[var(--muted)]">{copy.loadingFinnhub}</p>
      ) : null}
      {error ? (
        <p className="rounded-xl bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">
          {error}
        </p>
      ) : null}

      {renderNewsList(generalNews, copy.generalNews)}
      {renderNewsList(companyNews, copy.companyNews)}
    </div>
  );
}
