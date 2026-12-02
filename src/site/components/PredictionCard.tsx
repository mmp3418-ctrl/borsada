"use client";

import { t } from "@/lib/i18n";
import { formatLyd, formatUsd } from "@/site/lib/format";
import {
  isGeneralPrediction,
  MarketPrediction,
  SignalDirection,
  usePlatformStore,
} from "@/store/usePlatformStore";

function signalClass(signal: SignalDirection) {
  if (signal === "buy") return "bg-[var(--success-soft)] text-[var(--success)]";
  if (signal === "sell") return "bg-[var(--danger-soft)] text-[var(--danger)]";
  return "bg-[var(--secondary-soft)] text-[var(--secondary)]";
}

export function PredictionCard({
  item,
  compact = false,
}: {
  item: MarketPrediction;
  compact?: boolean;
}) {
  const locale = usePlatformStore((s) => s.locale);
  const usdToLydRate = usePlatformStore((s) => s.usdToLydRate);
  const copy = t(locale);

  const signalLabels: Record<SignalDirection, string> = {
    buy: copy.buy,
    sell: copy.sell,
    watch: copy.watch,
  };

  const note = locale === "en" ? item.noteEn : item.noteAr;
  const title = locale === "en" ? item.titleEn : item.titleAr;

  return (
    <article
      className={`rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] ${
        compact ? "bg-[var(--background)] p-4" : "p-5 sm:p-6"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          dir="ltr"
          className="rounded-xl bg-[var(--accent-soft)] px-2.5 py-1 text-sm font-extrabold text-[var(--accent)] tabular-nums"
        >
          {isGeneralPrediction(item.symbol) ? copy.generalNote : item.symbol}
        </span>
        {!isGeneralPrediction(item.symbol) ? (
          <h3 className="font-bold">
            {locale === "en" ? item.nameEn : item.nameAr}
          </h3>
        ) : null}
        <span
          className={`rounded-xl px-2 py-0.5 text-xs font-semibold ${signalClass(item.signal)}`}
        >
          {signalLabels[item.signal]}
        </span>
      </div>

      {title ? (
        <p className="mt-2 font-semibold text-[var(--secondary)]">{title}</p>
      ) : null}

      {item.updatedAt ? (
        <p className="mt-1 text-xs text-[var(--muted)]" dir="ltr">
          {new Date(item.updatedAt).toLocaleString(
            locale === "ar" ? "ar-LY" : "en-US"
          )}
        </p>
      ) : null}

      <div
        dir="ltr"
        className={`mt-4 grid gap-3 text-sm tabular-nums ${
          compact ? "sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-3"
        }`}
      >
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] px-3 py-2">
          <p className="text-xs font-semibold text-[var(--muted)]">
            {copy.entry}
          </p>
          <p className="mt-1 font-semibold text-[var(--foreground)]">
            {formatUsd(item.entryPrice)}
          </p>
          <p className="text-xs text-[var(--muted)]">
            {formatLyd(item.entryPrice, usdToLydRate)}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] px-3 py-2">
          <p className="text-xs font-semibold text-[var(--muted)]">
            {copy.target}
          </p>
          <p className="mt-1 font-semibold text-[var(--foreground)]">
            {formatUsd(item.targetPrice)}
          </p>
          <p className="text-xs text-[var(--muted)]">
            {formatLyd(item.targetPrice, usdToLydRate)}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] px-3 py-2">
          <p className="text-xs font-semibold text-[var(--muted)]">
            {copy.stopLoss}
          </p>
          <p className="mt-1 font-semibold text-[var(--foreground)]">
            {formatUsd(item.stopLoss)}
          </p>
          <p className="text-xs text-[var(--muted)]">
            {formatLyd(item.stopLoss, usdToLydRate)}
          </p>
        </div>
      </div>

      {note ? (
        <p
          className={`mt-4 whitespace-pre-wrap text-sm leading-7 ${
            compact ? "line-clamp-4" : ""
          }`}
        >
          {note}
        </p>
      ) : null}
    </article>
  );
}
