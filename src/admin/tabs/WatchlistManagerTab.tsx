"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Plus, RotateCcw, Search, Trash2 } from "lucide-react";
import { ActiveToggle } from "@/admin/components/ActiveToggle";
import {
  finnhubGet,
  FinnhubSearchResult,
  FinnhubSymbol,
} from "@/lib/finnhubClient";
import { t } from "@/lib/i18n";
import { STOCK_PRESETS, usePlatformStore } from "@/store/usePlatformStore";

const PAGE_SIZE = 40;

type BrowseItem = {
  symbol: string;
  description: string;
  type?: string;
};

export function WatchlistManagerTab({
  onNotify,
}: {
  onNotify: (message: string, type?: "success" | "error") => void;
}) {
  const locale = usePlatformStore((s) => s.locale);
  const copy = t(locale);
  const watchlist = usePlatformStore((s) => s.watchlist);
  const setStockActiveBySymbol = usePlatformStore((s) => s.setStockActiveBySymbol);
  const deleteStock = usePlatformStore((s) => s.deleteStock);
  const resetWatchlistToDefaults = usePlatformStore(
    (s) => s.resetWatchlistToDefaults
  );

  const [catalog, setCatalog] = useState<BrowseItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<BrowseItem[] | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [customSymbol, setCustomSymbol] = useState("");
  const [customNameAr, setCustomNameAr] = useState("");
  const [customNameEn, setCustomNameEn] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await finnhubGet<FinnhubSymbol[]>("stock/symbol", {
          exchange: "US",
        });
        if (cancelled) return;
        const mapped = (Array.isArray(data) ? data : [])
          .filter((item) => item.symbol)
          .map((item) => ({
            symbol: String(item.symbol).toUpperCase(),
            description: item.description || item.displaySymbol || item.symbol || "",
            type: item.type,
          }));
        setCatalog(mapped);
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
  }, [copy.fetchError]);

  const runSearch = async (event?: FormEvent) => {
    event?.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults(null);
      return;
    }
    setSearching(true);
    setError("");
    try {
      const data = await finnhubGet<FinnhubSearchResult>("search", { q });
      const mapped = (data.result || [])
        .filter((item) => item.symbol)
        .map((item) => ({
          symbol: String(item.symbol).toUpperCase(),
          description: item.description || item.displaySymbol || item.symbol || "",
          type: item.type,
        }));
      setSearchResults(mapped);
      setPage(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.fetchError);
    } finally {
      setSearching(false);
    }
  };

  const source = searchResults ?? catalog;
  const visible = useMemo(
    () => source.slice(0, page * PAGE_SIZE),
    [source, page]
  );
  const hasMore = visible.length < source.length;

  const enableStock = (symbol: string, description: string) => {
    setStockActiveBySymbol(symbol, true, {
      nameEn: description || symbol,
      nameAr: description || symbol,
    });
    onNotify(copy.stockAdded, "success");
  };

  const disableStock = (symbol: string) => {
    setStockActiveBySymbol(symbol, false);
    onNotify(copy.disabled, "success");
  };

  const addCustom = (event: FormEvent) => {
    event.preventDefault();
    const symbol = customSymbol.trim().toUpperCase();
    if (!symbol || !customNameAr.trim() || !customNameEn.trim()) {
      onNotify(copy.requiredFields, "error");
      return;
    }
    setStockActiveBySymbol(symbol, true, {
      nameAr: customNameAr.trim(),
      nameEn: customNameEn.trim(),
    });
    setCustomSymbol("");
    setCustomNameAr("");
    setCustomNameEn("");
    onNotify(copy.stockAdded, "success");
  };

  return (
    <div className="space-y-6">
      <section className="admin-card fade-up space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">{copy.browseUs}</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">{copy.searchStocks}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              resetWatchlistToDefaults();
              onNotify(copy.watchlistReset, "success");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--secondary)]/30 bg-[var(--secondary-soft)] px-3 py-2 text-sm font-semibold text-[var(--secondary)]"
          >
            <RotateCcw size={14} />
            {copy.resetDefaults}
          </button>
        </div>

        <form onSubmit={runSearch} className="flex flex-col gap-3 sm:flex-row">
          <input
            dir="ltr"
            className="admin-input text-left"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
          />
          <button type="submit" className="btn-primary shrink-0" disabled={searching}>
            <Search size={16} />
            {copy.searchStocks}
          </button>
          {searchResults ? (
            <button
              type="button"
              className="rounded-xl border border-[var(--border)] px-4 py-2 text-sm font-semibold"
              onClick={() => {
                setSearchResults(null);
                setSearchQuery("");
                setPage(1);
              }}
            >
              {copy.cancel}
            </button>
          ) : null}
        </form>

        <div className="flex flex-wrap gap-2">
          {STOCK_PRESETS.map((preset) => {
            const existing = watchlist.find((s) => s.symbol === preset.symbol);
            const enabled = !!existing?.isActive;
            return (
              <button
                key={preset.symbol}
                type="button"
                className={`preset-chip tabular-nums ${enabled ? "is-added" : ""}`}
                onClick={() =>
                  enabled
                    ? disableStock(preset.symbol)
                    : enableStock(preset.symbol, preset.nameEn)
                }
              >
                {preset.symbol}
              </button>
            );
          })}
        </div>

        {loading ? (
          <p className="text-sm text-[var(--muted)]">{copy.loadingFinnhub}</p>
        ) : null}
        {error ? (
          <p className="rounded-xl bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">
            {error}
          </p>
        ) : null}

        <div className="max-h-[28rem] space-y-2 overflow-auto rounded-2xl border border-[var(--border)] p-2">
          {visible.map((item) => {
            const existing = watchlist.find((s) => s.symbol === item.symbol);
            const enabled = !!existing?.isActive;
            return (
              <div
                key={item.symbol}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--background)] px-3 py-3"
              >
                <div className="min-w-0">
                  <p
                    dir="ltr"
                    className="font-extrabold text-[var(--accent)] tabular-nums"
                  >
                    {item.symbol}
                  </p>
                  <p className="truncate text-sm text-[var(--muted)]">
                    {item.description}
                  </p>
                </div>
                <button
                  type="button"
                  className={enabled ? "btn-secondary" : "btn-primary"}
                  onClick={() =>
                    enabled
                      ? disableStock(item.symbol)
                      : enableStock(item.symbol, item.description)
                  }
                >
                  {enabled ? copy.disable : copy.enable}
                </button>
              </div>
            );
          })}
        </div>

        {hasMore ? (
          <button
            type="button"
            className="btn-primary"
            onClick={() => setPage((p) => p + 1)}
          >
            {copy.loadMore}
          </button>
        ) : null}
      </section>

      <form onSubmit={addCustom} className="admin-card space-y-4 p-5 sm:p-6">
        <h3 className="text-lg font-bold">{copy.customSymbol}</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            dir="ltr"
            className="admin-input text-left uppercase tabular-nums"
            placeholder={copy.stockSymbol}
            value={customSymbol}
            onChange={(e) => setCustomSymbol(e.target.value.toUpperCase())}
            required
          />
          <input
            className="admin-input"
            placeholder={copy.nameAr}
            value={customNameAr}
            onChange={(e) => setCustomNameAr(e.target.value)}
            required
          />
          <input
            dir="ltr"
            className="admin-input text-left"
            placeholder={copy.nameEn}
            value={customNameEn}
            onChange={(e) => setCustomNameEn(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn-primary">
          <Plus size={16} />
          {copy.addStock}
        </button>
      </form>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-bold">{copy.watchlistTitle}</h3>
          <span className="text-sm tabular-nums text-[var(--muted)]">
            {watchlist.length} {copy.stocksCount}
          </span>
        </div>

        {watchlist.length === 0 ? (
          <div className="admin-card px-5 py-12 text-center text-[var(--muted)]">
            {copy.emptyWatchlist}
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {[...watchlist]
              .sort((a, b) => a.symbol.localeCompare(b.symbol))
              .map((stock) => (
                <article key={stock.id} className="admin-card overflow-hidden p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p
                        dir="ltr"
                        className="text-xl font-extrabold text-[var(--accent)] tabular-nums"
                      >
                        {stock.symbol}
                      </p>
                      <p className="font-semibold">
                        {locale === "en" ? stock.nameEn : stock.nameAr}
                      </p>
                    </div>
                    <span
                      className={`rounded-lg px-2 py-0.5 text-xs font-semibold ${
                        stock.isActive
                          ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "bg-[var(--danger-soft)] text-[var(--danger)]"
                      }`}
                    >
                      {stock.isActive ? copy.enabled : copy.disabled}
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <ActiveToggle
                      checked={stock.isActive}
                      onChange={() =>
                        setStockActiveBySymbol(stock.symbol, !stock.isActive)
                      }
                      activeLabel={copy.enabled}
                      inactiveLabel={copy.disabled}
                    />
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(stock.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-3 py-2 text-sm font-semibold text-[var(--danger)]"
                    >
                      <Trash2 size={15} />
                      {copy.delete}
                    </button>
                  </div>
                  {deleteConfirmId === stock.id ? (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--danger-soft)] px-3 py-2">
                      <p className="text-sm font-semibold text-[var(--danger)]">
                        {copy.deleteStockQ}
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm"
                          onClick={() => setDeleteConfirmId(null)}
                        >
                          {copy.cancel}
                        </button>
                        <button
                          type="button"
                          className="rounded-xl bg-[var(--danger)] px-3 py-1.5 text-sm font-bold text-white"
                          onClick={() => {
                            deleteStock(stock.id);
                            setDeleteConfirmId(null);
                            onNotify(copy.stockDeleted, "success");
                          }}
                        >
                          {copy.confirmDelete}
                        </button>
                      </div>
                    </div>
                  ) : null}
                </article>
              ))}
          </div>
        )}
      </section>
    </div>
  );
}
