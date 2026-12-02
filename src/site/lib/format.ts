export function formatUsd(value: number | undefined | null) {
  if (value === undefined || value === null || Number.isNaN(Number(value))) {
    return "—";
  }
  return `$${Number(value).toFixed(2)}`;
}

export function formatLyd(value: number | undefined | null, rate: number) {
  if (value === undefined || value === null || Number.isNaN(Number(value))) {
    return "—";
  }
  return `${(Number(value) * rate).toFixed(2)} LYD`;
}

export function formatPct(value: number | undefined | null) {
  if (value === undefined || value === null || Number.isNaN(Number(value))) {
    return "—";
  }
  const n = Number(value);
  return `${n > 0 ? "+" : ""}${n.toFixed(2)}%`;
}

export function formatUnixDate(value: number | undefined, locale: string) {
  if (!value) return "—";
  return new Date(value * 1000).toLocaleString(locale === "ar" ? "ar-LY" : "en-US");
}
