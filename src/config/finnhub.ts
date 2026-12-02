/**
 * Finnhub API key is managed only in code / env — never exposed in /admin UI.
 */
export const FINNHUB_API_KEY =
  process.env.NEXT_PUBLIC_FINNHUB_API_KEY ||
  "dc841cpr01qmf0if70rgdc841cpr01qmf0if70s0";

export const FINNHUB_BASE_URL = "https://finnhub.io/api/v1";

export function hasFinnhubApiKey() {
  return FINNHUB_API_KEY.length > 0;
}
