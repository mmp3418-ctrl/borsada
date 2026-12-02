export type FinnhubQuote = {
  c: number;
  d: number;
  dp: number;
  h: number;
  l: number;
  o: number;
  pc: number;
  t?: number;
};

export async function fetchFinnhubQuote(symbol: string): Promise<FinnhubQuote> {
  const response = await fetch(
    `/api/finnhub/quote?symbol=${encodeURIComponent(symbol)}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(
      typeof payload?.message === "string"
        ? payload.message
        : `Quote request failed (${response.status})`
    );
  }

  return (await response.json()) as FinnhubQuote;
}
