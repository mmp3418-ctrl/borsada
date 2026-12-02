"use client";

import { FormEvent, useMemo, useState } from "react";
import { Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { ActiveToggle } from "@/features/admin/components/ActiveToggle";
import { t } from "@/lib/i18n";
import {
  STOCK_PRESETS,
  usePlatformStore,
  WatchlistStock,
} from "@/store/usePlatformStore";

export function WatchlistManagerTab({
  onNotify,
}: {
  onNotify: (message: string, type?: "success" | "error") => void;
}) {
  const locale = usePlatformStore((s) => s.locale);
  const copy = t(locale);
  const watchlist = usePlatformStore((s) => s.watchlist);
  const addStock = usePlatformStore((s) => s.addStock);
  const updateStock = usePlatformStore((s) => s.updateStock);
  const deleteStock = usePlatformStore((s) => s.deleteStock);
  const toggleStockActive = usePlatformStore((s) => s.toggleStockActive);
  const resetWatchlistToDefaults = usePlatformStore(
    (s) => s.resetWatchlistToDefaults
  );

  const [symbol, setSymbol] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const sorted = useMemo(
    () => [...watchlist].sort((a, b) => a.symbol.localeCompare(b.symbol, "en")),
    [watchlist]
  );

  const resetForm = () => {
    setSymbol("");
    setNameAr("");
    setNameEn("");
    setEditingId(null);
  };

  const startEdit = (stock: WatchlistStock) => {
    setEditingId(stock.id);
    setSymbol(stock.symbol);
    setNameAr(stock.nameAr);
    setNameEn(stock.nameEn);
  };

  const saveStock = (nextSymbol: string, nextAr: string, nextEn: string) => {
    const symbolValue = nextSymbol.trim().toUpperCase();
    if (!symbolValue || !nextAr.trim() || !nextEn.trim()) {
      onNotify(copy.requiredFields, "error");
      return false;
    }

    const duplicate = watchlist.some(
      (item) => item.symbol === symbolValue && item.id !== editingId
    );
    if (duplicate) {
      onNotify(copy.stockExists, "error");
      return false;
    }

    if (editingId) {
      updateStock(editingId, {
        symbol: symbolValue,
        nameAr: nextAr.trim(),
        nameEn: nextEn.trim(),
      });
      onNotify(copy.stockUpdated, "success");
      resetForm();
      return true;
    }

    addStock({
      symbol: symbolValue,
      nameAr: nextAr.trim(),
      nameEn: nextEn.trim(),
      isActive: true,
    });
    onNotify(copy.stockAdded, "success");
    return true;
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (saveStock(symbol, nameAr, nameEn) && !editingId) {
      resetForm();
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="admin-card fade-up space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">
              {editingId ? copy.editStock : copy.addStock}
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">{copy.presets}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] px-3 py-2 text-sm font-semibold hover:bg-[var(--surface-hover)]"
              >
                <X size={14} />
                {copy.cancelEdit}
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => {
                resetWatchlistToDefaults();
                resetForm();
                onNotify(copy.watchlistReset, "success");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--secondary)]/30 bg-[var(--secondary-soft)] px-3 py-2 text-sm font-semibold text-[var(--secondary)]"
            >
              <RotateCcw size={14} />
              {copy.resetDefaults}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {STOCK_PRESETS.map((preset) => {
            const exists = watchlist.some((s) => s.symbol === preset.symbol);
            return (
              <button
                key={preset.symbol}
                type="button"
                disabled={exists && !editingId}
                className={`preset-chip tabular-nums ${exists && !editingId ? "is-added" : ""}`}
                onClick={() => {
                  if (editingId) {
                    setSymbol(preset.symbol);
                    setNameAr(preset.nameAr);
                    setNameEn(preset.nameEn);
                    return;
                  }
                  if (saveStock(preset.symbol, preset.nameAr, preset.nameEn)) {
                    resetForm();
                  }
                }}
              >
                {preset.symbol}
                {exists && !editingId ? ` · ${copy.alreadyInList}` : ""}
              </button>
            );
          })}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="admin-label" htmlFor="stock-symbol">
              {copy.stockSymbol}
            </label>
            <input
              id="stock-symbol"
              dir="ltr"
              className="admin-input text-left uppercase tabular-nums"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              placeholder="AAPL"
              required
            />
          </div>
          <div>
            <label className="admin-label" htmlFor="stock-name-ar">
              {copy.nameAr}
            </label>
            <input
              id="stock-name-ar"
              className="admin-input"
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="admin-label" htmlFor="stock-name-en">
              {copy.nameEn}
            </label>
            <input
              id="stock-name-en"
              dir="ltr"
              className="admin-input text-left"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              required
            />
          </div>
        </div>

        <button type="submit" className="btn-primary">
          {editingId ? <Pencil size={18} /> : <Plus size={18} />}
          {editingId ? copy.saveChanges : copy.addStock}
        </button>
      </form>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-bold">{copy.watchlistTitle}</h3>
          <span className="text-sm tabular-nums text-[var(--muted)]">
            {sorted.length} {copy.stocksCount}
          </span>
        </div>

        {sorted.length === 0 ? (
          <div className="admin-card px-5 py-12 text-center text-[var(--muted)]">
            {copy.emptyWatchlist}
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {sorted.map((stock) => {
              const confirming = deleteConfirmId === stock.id;
              return (
                <article key={stock.id} className="admin-card overflow-hidden">
                  <div className="flex flex-col gap-4 p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p
                          dir="ltr"
                          className="text-xl font-extrabold tracking-wide text-[var(--accent)] tabular-nums"
                        >
                          {stock.symbol}
                        </p>
                        <p className="mt-1 font-semibold">
                          {locale === "en" ? stock.nameEn : stock.nameAr}
                        </p>
                        <p className="text-xs text-[var(--muted)]" dir="auto">
                          {locale === "en" ? stock.nameAr : stock.nameEn}
                        </p>
                      </div>
                      <span
                        className={`rounded-lg px-2 py-0.5 text-xs font-semibold ${
                          stock.isActive
                            ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                            : "bg-[var(--danger-soft)] text-[var(--danger)]"
                        }`}
                      >
                        {stock.isActive ? copy.active : copy.hidden}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <ActiveToggle
                        checked={stock.isActive}
                        onChange={() => toggleStockActive(stock.id)}
                        activeLabel={copy.active}
                        inactiveLabel={copy.hidden}
                      />
                      <button
                        type="button"
                        onClick={() => startEdit(stock)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-2 text-sm font-semibold hover:bg-[var(--surface-hover)]"
                      >
                        <Pencil size={15} />
                        {copy.edit}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(stock.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-3 py-2 text-sm font-semibold text-[var(--danger)]"
                      >
                        <Trash2 size={15} />
                        {copy.delete}
                      </button>
                    </div>
                  </div>

                  {confirming ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--danger-soft)] px-4 py-3">
                      <p className="text-sm font-semibold text-[var(--danger)]">
                        {copy.deleteStockQ}
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmId(null)}
                          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-semibold"
                        >
                          {copy.cancel}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteStock(stock.id);
                            setDeleteConfirmId(null);
                            if (editingId === stock.id) resetForm();
                            onNotify(copy.stockDeleted, "success");
                          }}
                          className="rounded-xl bg-[var(--danger)] px-3 py-2 text-sm font-bold text-white"
                        >
                          {copy.confirmDelete}
                        </button>
                      </div>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
