"use client";

import { FormEvent, useMemo, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { ActiveToggle } from "@/admin/components/ActiveToggle";
import { t } from "@/lib/i18n";
import {
  GENERAL_MARKET_SYMBOL,
  isGeneralPrediction,
  MarketPrediction,
  SignalDirection,
  usePlatformStore,
} from "@/store/usePlatformStore";

type FormState = {
  isGeneral: boolean;
  symbol: string;
  nameAr: string;
  nameEn: string;
  titleAr: string;
  titleEn: string;
  signal: SignalDirection;
  entryPrice: string;
  targetPrice: string;
  stopLoss: string;
  noteAr: string;
  noteEn: string;
  isActive: boolean;
};

const emptyForm: FormState = {
  isGeneral: false,
  symbol: "",
  nameAr: "",
  nameEn: "",
  titleAr: "",
  titleEn: "",
  signal: "buy",
  entryPrice: "",
  targetPrice: "",
  stopLoss: "",
  noteAr: "",
  noteEn: "",
  isActive: true,
};

function signalBadgeClass(signal: SignalDirection) {
  if (signal === "buy") return "bg-[var(--success-soft)] text-[var(--success)]";
  if (signal === "sell") return "bg-[var(--danger-soft)] text-[var(--danger)]";
  return "bg-[var(--secondary-soft)] text-[var(--secondary)]";
}

export function PredictionsManagerTab({
  onNotify,
}: {
  onNotify: (message: string, type?: "success" | "error") => void;
}) {
  const locale = usePlatformStore((s) => s.locale);
  const copy = t(locale);
  const watchlist = usePlatformStore((s) => s.watchlist);
  const predictions = usePlatformStore((s) => s.predictions);
  const addPrediction = usePlatformStore((s) => s.addPrediction);
  const updatePrediction = usePlatformStore((s) => s.updatePrediction);
  const deletePrediction = usePlatformStore((s) => s.deletePrediction);
  const togglePredictionActive = usePlatformStore((s) => s.togglePredictionActive);

  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const signalLabels: Record<SignalDirection, string> = {
    buy: copy.buy,
    sell: copy.sell,
    watch: copy.watch,
  };

  const sorted = useMemo(
    () =>
      [...predictions].sort((a, b) =>
        (b.updatedAt || "").localeCompare(a.updatedAt || "")
      ),
    [predictions]
  );

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const applyStockSelection = (symbol: string) => {
    const stock = watchlist.find((item) => item.symbol === symbol);
    setForm((prev) => ({
      ...prev,
      isGeneral: false,
      symbol,
      nameAr: stock?.nameAr || prev.nameAr,
      nameEn: stock?.nameEn || prev.nameEn,
    }));
  };

  const startEdit = (item: MarketPrediction) => {
    const general = isGeneralPrediction(item.symbol);
    setEditingId(item.id);
    setForm({
      isGeneral: general,
      symbol: general ? "" : item.symbol,
      nameAr: item.nameAr,
      nameEn: item.nameEn,
      titleAr: item.titleAr || "",
      titleEn: item.titleEn || "",
      signal: item.signal,
      entryPrice: String(item.entryPrice),
      targetPrice: String(item.targetPrice),
      stopLoss: String(item.stopLoss),
      noteAr: item.noteAr,
      noteEn: item.noteEn,
      isActive: item.isActive,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const entryPrice = Number(form.entryPrice);
    const targetPrice = Number(form.targetPrice);
    const stopLoss = Number(form.stopLoss);

    const symbol = form.isGeneral
      ? GENERAL_MARKET_SYMBOL
      : form.symbol.trim().toUpperCase();
    const nameAr = form.isGeneral
      ? form.nameAr.trim() || "السوق العام"
      : form.nameAr.trim();
    const nameEn = form.isGeneral
      ? form.nameEn.trim() || "General Market"
      : form.nameEn.trim();

    if (!form.isGeneral && !symbol) {
      onNotify(copy.selectStock, "error");
      return;
    }

    if (
      !nameAr ||
      !nameEn ||
      !form.titleAr.trim() ||
      !form.titleEn.trim() ||
      !form.noteAr.trim() ||
      !form.noteEn.trim()
    ) {
      onNotify(copy.requiredFields, "error");
      return;
    }

    if ([entryPrice, targetPrice, stopLoss].some((n) => Number.isNaN(n) || n < 0)) {
      onNotify(copy.requiredFields, "error");
      return;
    }

    const payload = {
      symbol,
      nameAr,
      nameEn,
      titleAr: form.titleAr.trim(),
      titleEn: form.titleEn.trim(),
      signal: form.signal,
      entryPrice,
      targetPrice,
      stopLoss,
      noteAr: form.noteAr.trim(),
      noteEn: form.noteEn.trim(),
      isActive: form.isActive,
    };

    if (editingId) {
      updatePrediction(editingId, payload);
      onNotify(copy.predictionUpdated, "success");
    } else {
      addPrediction(payload);
      onNotify(copy.predictionSaved, "success");
    }

    resetForm();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="admin-card fade-up space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="text-xl font-bold">
            {editingId ? copy.editPrediction : copy.addPrediction}
          </h2>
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
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={`preset-chip ${!form.isGeneral ? "is-added" : ""}`}
            onClick={() => setForm((p) => ({ ...p, isGeneral: false }))}
          >
            {copy.linkedStock}
          </button>
          <button
            type="button"
            className={`preset-chip ${form.isGeneral ? "is-added" : ""}`}
            onClick={() =>
              setForm((p) => ({
                ...p,
                isGeneral: true,
                symbol: "",
                nameAr: p.nameAr || "السوق العام",
                nameEn: p.nameEn || "General Market",
              }))
            }
          >
            {copy.generalNote}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {!form.isGeneral ? (
            <div className="sm:col-span-2">
              <label className="admin-label" htmlFor="pred-symbol">
                {copy.selectStock}
              </label>
              <select
                id="pred-symbol"
                className="admin-input"
                value={form.symbol}
                onChange={(e) => applyStockSelection(e.target.value)}
                required={!form.isGeneral}
              >
                <option value="">{copy.selectStock}</option>
                {watchlist.map((stock) => (
                  <option key={stock.id} value={stock.symbol}>
                    {stock.symbol} — {locale === "en" ? stock.nameEn : stock.nameAr}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div>
            <label className="admin-label" htmlFor="pred-name-ar">
              {copy.nameAr}
            </label>
            <input
              id="pred-name-ar"
              className="admin-input"
              value={form.nameAr}
              onChange={(e) => setForm((p) => ({ ...p, nameAr: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="admin-label" htmlFor="pred-name-en">
              {copy.nameEn}
            </label>
            <input
              id="pred-name-en"
              dir="ltr"
              className="admin-input text-left"
              value={form.nameEn}
              onChange={(e) => setForm((p) => ({ ...p, nameEn: e.target.value }))}
              required
            />
          </div>

          <div>
            <label className="admin-label" htmlFor="pred-title-ar">
              {copy.titleAr}
            </label>
            <input
              id="pred-title-ar"
              className="admin-input"
              value={form.titleAr}
              onChange={(e) => setForm((p) => ({ ...p, titleAr: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="admin-label" htmlFor="pred-title-en">
              {copy.titleEn}
            </label>
            <input
              id="pred-title-en"
              dir="ltr"
              className="admin-input text-left"
              value={form.titleEn}
              onChange={(e) => setForm((p) => ({ ...p, titleEn: e.target.value }))}
              required
            />
          </div>

          <div className="sm:col-span-2">
            <label className="admin-label" htmlFor="pred-signal">
              {copy.signal}
            </label>
            <select
              id="pred-signal"
              className="admin-input"
              value={form.signal}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  signal: e.target.value as SignalDirection,
                }))
              }
            >
              {(Object.keys(signalLabels) as SignalDirection[]).map((key) => (
                <option key={key} value={key}>
                  {signalLabels[key]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="admin-label" htmlFor="pred-entry">
              {copy.entry}
            </label>
            <input
              id="pred-entry"
              type="number"
              step="0.01"
              min="0"
              dir="ltr"
              className="admin-input text-left tabular-nums"
              value={form.entryPrice}
              onChange={(e) =>
                setForm((p) => ({ ...p, entryPrice: e.target.value }))
              }
              required
            />
          </div>
          <div>
            <label className="admin-label" htmlFor="pred-target">
              {copy.target}
            </label>
            <input
              id="pred-target"
              type="number"
              step="0.01"
              min="0"
              dir="ltr"
              className="admin-input text-left tabular-nums"
              value={form.targetPrice}
              onChange={(e) =>
                setForm((p) => ({ ...p, targetPrice: e.target.value }))
              }
              required
            />
          </div>
          <div>
            <label className="admin-label" htmlFor="pred-stop">
              {copy.stopLoss}
            </label>
            <input
              id="pred-stop"
              type="number"
              step="0.01"
              min="0"
              dir="ltr"
              className="admin-input text-left tabular-nums"
              value={form.stopLoss}
              onChange={(e) =>
                setForm((p) => ({ ...p, stopLoss: e.target.value }))
              }
              required
            />
          </div>
          <div className="flex items-end">
            <ActiveToggle
              checked={form.isActive}
              onChange={() =>
                setForm((p) => ({ ...p, isActive: !p.isActive }))
              }
              activeLabel={copy.visibleOnSite}
              inactiveLabel={copy.hiddenFromSite}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="admin-label" htmlFor="pred-note-ar">
              {copy.noteAr}
            </label>
            <textarea
              id="pred-note-ar"
              className="admin-input min-h-28 resize-y"
              value={form.noteAr}
              onChange={(e) => setForm((p) => ({ ...p, noteAr: e.target.value }))}
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label className="admin-label" htmlFor="pred-note-en">
              {copy.noteEn}
            </label>
            <textarea
              id="pred-note-en"
              dir="ltr"
              className="admin-input min-h-28 resize-y text-left"
              value={form.noteEn}
              onChange={(e) => setForm((p) => ({ ...p, noteEn: e.target.value }))}
              required
            />
          </div>
        </div>

        <button type="submit" className="btn-primary">
          {editingId ? <Pencil size={18} /> : <Plus size={18} />}
          {editingId ? copy.saveChanges : copy.addPrediction}
        </button>
      </form>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-bold">{copy.predictionsList}</h3>
          <span className="text-sm tabular-nums text-[var(--muted)]">
            {sorted.length} {copy.notesCount}
          </span>
        </div>

        {sorted.length === 0 ? (
          <div className="admin-card px-5 py-12 text-center text-[var(--muted)]">
            {copy.noNotes}
          </div>
        ) : (
          sorted.map((item) => {
            const confirming = deleteConfirmId === item.id;
            const general = isGeneralPrediction(item.symbol);
            return (
              <article key={item.id} className="admin-card overflow-hidden">
                <div className="space-y-4 p-4 sm:p-5">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          dir="ltr"
                          className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 text-sm font-extrabold text-[var(--accent)] tabular-nums"
                        >
                          {general ? copy.generalNote : item.symbol}
                        </span>
                        <h4 className="font-bold">
                          {locale === "en" ? item.nameEn : item.nameAr}
                        </h4>
                        <span
                          className={`rounded-lg px-2 py-0.5 text-xs font-semibold ${signalBadgeClass(item.signal)}`}
                        >
                          {signalLabels[item.signal]}
                        </span>
                      </div>
                      <p className="font-semibold text-[var(--secondary)]">
                        {locale === "en" ? item.titleEn : item.titleAr}
                      </p>
                      <p className="text-xs text-[var(--muted)]" dir="ltr">
                        {item.updatedAt
                          ? new Date(item.updatedAt).toLocaleString(
                              locale === "ar" ? "ar-LY" : "en-US"
                            )
                          : ""}
                      </p>
                      <div
                        dir="ltr"
                        className="flex flex-wrap gap-3 text-xs tabular-nums text-[var(--muted)]"
                      >
                        <span>Entry ${item.entryPrice.toFixed(2)}</span>
                        <span>Target ${item.targetPrice.toFixed(2)}</span>
                        <span>SL ${item.stopLoss.toFixed(2)}</span>
                      </div>
                      <p className="whitespace-pre-wrap text-sm leading-7">
                        {locale === "en" ? item.noteEn : item.noteAr}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <ActiveToggle
                        checked={item.isActive}
                        onChange={() => togglePredictionActive(item.id)}
                        activeLabel={copy.active}
                        inactiveLabel={copy.hidden}
                      />
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-2 text-sm font-semibold hover:bg-[var(--surface-hover)]"
                      >
                        <Pencil size={15} />
                        {copy.edit}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(item.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-3 py-2 text-sm font-semibold text-[var(--danger)]"
                      >
                        <Trash2 size={15} />
                        {copy.delete}
                      </button>
                    </div>
                  </div>
                </div>

                {confirming ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--danger-soft)] px-4 py-3">
                    <p className="text-sm font-semibold text-[var(--danger)]">
                      {copy.deleteNoteQ}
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
                          deletePrediction(item.id);
                          setDeleteConfirmId(null);
                          if (editingId === item.id) resetForm();
                          onNotify(copy.predictionDeleted, "success");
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
          })
        )}
      </section>
    </div>
  );
}
