export async function finnhubGet<T = unknown>(
  endpoint: string,
  params: Record<string, string | number | undefined> = {}
): Promise<T> {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") search.set(key, String(value));
  });

  const qs = search.toString();
  const response = await fetch(
    `/api/finnhub/${endpoint}${qs ? `?${qs}` : ""}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(
      typeof payload?.message === "string"
        ? payload.message
        : `Finnhub ${endpoint} failed (${response.status})`
    );
  }

  return (await response.json()) as T;
}

export type FinnhubQuote = Record<string, number | string | null | undefined> & {
  c?: number;
  d?: number;
  dp?: number;
  h?: number;
  l?: number;
  o?: number;
  pc?: number;
  t?: number;
};

export type FinnhubProfile = Record<string, unknown> & {
  name?: string;
  ticker?: string;
  exchange?: string;
  finnhubIndustry?: string;
  logo?: string;
  weburl?: string;
  currency?: string;
};

export type FinnhubNewsItem = {
  id?: number;
  headline?: string;
  summary?: string;
  source?: string;
  url?: string;
  datetime?: number;
  image?: string;
  category?: string;
  related?: string;
};

export type FinnhubSymbol = {
  currency?: string;
  description?: string;
  displaySymbol?: string;
  figi?: string;
  mic?: string;
  symbol?: string;
  type?: string;
};

export type FinnhubSearchResult = {
  count?: number;
  result?: Array<{
    description?: string;
    displaySymbol?: string;
    symbol?: string;
    type?: string;
  }>;
};

export function newsItemKey(item: FinnhubNewsItem) {
  if (item.id !== undefined && item.id !== null) return String(item.id);
  return `${item.url || "no-url"}|${item.datetime || 0}|${item.headline || ""}`;
}
