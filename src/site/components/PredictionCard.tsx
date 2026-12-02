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

export function PredictionCard({ item }: { item: MarketPrediction }) {
  const locale = usePlatformStore((s) => s.locale);
  const usdToLydRate = usePlatformStore((s) => s.usdToLydRate);
  const copy = t(locale);

  const signalLabels: Record<SignalDirection, string> = {
    buy: copy.buy,
    sell: copy.sell,
    watch: copy.watch,
  };

  return (
    <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)]">
      <div className="flex flex-wrap items-center gap-2">
        <span
          dir="ltr"
          className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 text-sm font-extrabold text-[var(--accent)] tabular-nums"
        >
          {isGeneralPrediction(item.symbol) ? copy.generalNote : item.symbol}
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
      {(item.titleEn || item.titleAr) && (
        <p className="mt-2 font-semibold text-[var(--secondary)]">
          {locale === "en" ? item.titleEn : item.titleAr}
        </p>
      )}
      {item.updatedAt ? (
        <p className="mt-1 text-xs text-[var(--muted)]" dir="ltr">
          {new Date(item.updatedAt).toLocaleString(
            locale === "ar" ? "ar-LY" : "en-US"
          )}
        </p>
      ) : null}

      <div
        dir="ltr"
        className="mt-3 grid gap-2 text-sm tabular-nums text-[var(--muted)] sm:grid-cols-3"
      >
        <div>
          <p className="text-xs">Entry</p>
          <p className="font-semibold text-[var(--foreground)]">
            {formatUsd(item.entryPrice)}
          </p>
          <p className="text-xs">{formatLyd(item.entryPrice, usdToLydRate)}</p>
        </div>
        <div>
          <p className="text-xs">Target</p>
          <p className="font-semibold text-[var(--foreground)]">
            {formatUsd(item.targetPrice)}
          </p>
          <p className="text-xs">{formatLyd(item.targetPrice, usdToLydRate)}</p>
        </div>
        <div>
          <p className="text-xs">SL</p>
          <p className="font-semibold text-[var(--foreground)]">
            {formatUsd(item.stopLoss)}
          </p>
          <p className="text-xs">{formatLyd(item.stopLoss, usdToLydRate)}</p>
        </div>
      </div>

      <p className="mt-4 whitespace-pre-wrap text-sm leading-7">
        {locale === "en" ? item.noteEn : item.noteAr}
      </p>
    </article>
  );
}
