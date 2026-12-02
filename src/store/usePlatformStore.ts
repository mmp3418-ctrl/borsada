"use client";

import { create } from "zustand";
import { persist, createJSONStorage, StateStorage } from "zustand/middleware";
import type { Locale } from "@/lib/i18n";

export type ThemeMode = "light" | "dark";
export type SignalDirection = "buy" | "sell" | "watch";

export const GENERAL_MARKET_SYMBOL = "GENERAL";
export const PLATFORM_SYNC_EVENT = "borsada-platform-sync";

export interface PlatformSettings {
  platformNameAr: string;
  platformNameEn: string;
  subtitleAr: string;
  subtitleEn: string;
  usdToLydRate: number;
}

export interface WatchlistStock {
  id: string;
  symbol: string;
  nameAr: string;
  nameEn: string;
  isActive: boolean;
}

export interface MarketPrediction {
  id: string;
  symbol: string;
  nameAr: string;
  nameEn: string;
  signal: SignalDirection;
  entryPrice: number;
  targetPrice: number;
  stopLoss: number;
  noteAr: string;
  noteEn: string;
  isActive: boolean;
  updatedAt: string;
}

export const STOCK_PRESETS: Omit<WatchlistStock, "id" | "isActive">[] = [
  { symbol: "AAPL", nameAr: "شركة أبل", nameEn: "Apple Inc." },
  { symbol: "NVDA", nameAr: "شركة إنفيديا", nameEn: "NVIDIA Corp." },
  { symbol: "TSLA", nameAr: "شركة تسلا", nameEn: "Tesla Inc." },
  { symbol: "MSFT", nameAr: "شركة مايكروسوفت", nameEn: "Microsoft Corp." },
  { symbol: "AMZN", nameAr: "شركة أمازون", nameEn: "Amazon.com Inc." },
  { symbol: "META", nameAr: "شركة ميتا", nameEn: "Meta Platforms" },
  { symbol: "GOOGL", nameAr: "شركة ألفابت", nameEn: "Alphabet Inc." },
];

interface PlatformState extends PlatformSettings {
  locale: Locale;
  theme: ThemeMode;
  watchlist: WatchlistStock[];
  predictions: MarketPrediction[];
  _hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  setLocale: (locale: Locale) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  updateSettings: (settings: Partial<PlatformSettings>) => void;
  addStock: (stock: Omit<WatchlistStock, "id">) => void;
  updateStock: (id: string, patch: Partial<Omit<WatchlistStock, "id">>) => void;
  deleteStock: (id: string) => void;
  toggleStockActive: (id: string) => void;
  resetWatchlistToDefaults: () => void;
  addPrediction: (prediction: Omit<MarketPrediction, "id" | "updatedAt">) => void;
  updatePrediction: (
    id: string,
    patch: Partial<Omit<MarketPrediction, "id" | "updatedAt">>
  ) => void;
  deletePrediction: (id: string) => void;
  togglePredictionActive: (id: string) => void;
  replaceFromStorage: (partial: Partial<PlatformState>) => void;
}

export const STORAGE_KEY = "borsada-platform-store";

export function createDefaultWatchlist(): WatchlistStock[] {
  return STOCK_PRESETS.slice(0, 4).map((item) => ({
    ...item,
    id: `stock-${item.symbol.toLowerCase()}`,
    isActive: true,
  }));
}

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function dispatchPlatformSync() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(PLATFORM_SYNC_EVENT, {
      detail: { at: Date.now() },
    })
  );
}

const syncingStorage: StateStorage = {
  getItem: (name) => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(name);
  },
  setItem: (name, value) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(name, value);
    dispatchPlatformSync();
  },
  removeItem: (name) => {
    if (typeof window === "undefined") return;
    localStorage.removeItem(name);
    dispatchPlatformSync();
  },
};

function normalizeWatchlist(items: unknown): WatchlistStock[] {
  if (!Array.isArray(items) || items.length === 0) return createDefaultWatchlist();
  return items.map((raw, index) => {
    const item = raw as Partial<WatchlistStock> & { name?: string };
    const symbol = (item.symbol || `TICK${index}`).toUpperCase();
    const preset = STOCK_PRESETS.find((p) => p.symbol === symbol);
    return {
      id: item.id || `stock-${symbol.toLowerCase()}-${index}`,
      symbol,
      nameAr: item.nameAr || preset?.nameAr || item.name || symbol,
      nameEn: item.nameEn || preset?.nameEn || symbol,
      isActive: item.isActive !== false,
    };
  });
}

function normalizePredictions(items: unknown): MarketPrediction[] {
  if (!Array.isArray(items)) return [];
  return items.map((raw, index) => {
    const item = raw as Partial<MarketPrediction>;
    const symbol = (item.symbol || GENERAL_MARKET_SYMBOL).toUpperCase() || GENERAL_MARKET_SYMBOL;
    return {
      id: item.id || `pred-${index}`,
      symbol,
      nameAr:
        item.nameAr ||
        (symbol === GENERAL_MARKET_SYMBOL ? "السوق العام" : ""),
      nameEn:
        item.nameEn ||
        item.nameAr ||
        (symbol === GENERAL_MARKET_SYMBOL ? "General Market" : ""),
      signal: item.signal || "watch",
      entryPrice: Number(item.entryPrice) || 0,
      targetPrice: Number(item.targetPrice) || 0,
      stopLoss: Number(item.stopLoss) || 0,
      noteAr: item.noteAr || "",
      noteEn: item.noteEn || item.noteAr || "",
      isActive: item.isActive !== false,
      updatedAt: item.updatedAt || new Date(0).toISOString(),
    };
  });
}

export const usePlatformStore = create<PlatformState>()(
  persist(
    (set, get) => ({
      platformNameAr: "بورصة ليبيا",
      platformNameEn: "Libya Bourse",
      subtitleAr:
        "منصة عربية لمتابعة الأسهم العالمية مع ملاحظات وتوقعات السوق",
      subtitleEn:
        "An Arabic platform for global stocks with live market notes and predictions",
      usdToLydRate: 7.5,
      locale: "ar",
      theme: "light",
      watchlist: createDefaultWatchlist(),
      predictions: [],
      _hasHydrated: false,
      setHasHydrated: (value) => set({ _hasHydrated: value }),
      setLocale: (locale) => set({ locale }),
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set({ theme: get().theme === "light" ? "dark" : "light" }),
      updateSettings: (settings) => set({ ...settings }),
      addStock: (stock) =>
        set({
          watchlist: [
            ...get().watchlist,
            {
              ...stock,
              id: createId("stock"),
              symbol: stock.symbol.toUpperCase(),
            },
          ],
        }),
      updateStock: (id, patch) =>
        set({
          watchlist: get().watchlist.map((item) =>
            item.id === id
              ? {
                  ...item,
                  ...patch,
                  symbol: patch.symbol
                    ? patch.symbol.toUpperCase()
                    : item.symbol,
                }
              : item
          ),
        }),
      deleteStock: (id) =>
        set({ watchlist: get().watchlist.filter((item) => item.id !== id) }),
      toggleStockActive: (id) =>
        set({
          watchlist: get().watchlist.map((item) =>
            item.id === id ? { ...item, isActive: !item.isActive } : item
          ),
        }),
      resetWatchlistToDefaults: () =>
        set({ watchlist: createDefaultWatchlist() }),
      addPrediction: (prediction) =>
        set({
          predictions: [
            {
              ...prediction,
              id: createId("pred"),
              symbol: (prediction.symbol || GENERAL_MARKET_SYMBOL).toUpperCase(),
              updatedAt: new Date().toISOString(),
            },
            ...get().predictions,
          ],
        }),
      updatePrediction: (id, patch) =>
        set({
          predictions: get().predictions.map((item) =>
            item.id === id
              ? {
                  ...item,
                  ...patch,
                  symbol: patch.symbol
                    ? patch.symbol.toUpperCase()
                    : item.symbol,
                  updatedAt: new Date().toISOString(),
                }
              : item
          ),
        }),
      deletePrediction: (id) =>
        set({
          predictions: get().predictions.filter((item) => item.id !== id),
        }),
      togglePredictionActive: (id) =>
        set({
          predictions: get().predictions.map((item) =>
            item.id === id ? { ...item, isActive: !item.isActive } : item
          ),
        }),
      replaceFromStorage: (partial) =>
        set({
          platformNameAr: partial.platformNameAr ?? get().platformNameAr,
          platformNameEn: partial.platformNameEn ?? get().platformNameEn,
          subtitleAr: partial.subtitleAr ?? get().subtitleAr,
          subtitleEn: partial.subtitleEn ?? get().subtitleEn,
          usdToLydRate: partial.usdToLydRate ?? get().usdToLydRate,
          locale: partial.locale ?? get().locale,
          theme: partial.theme ?? get().theme,
          watchlist: partial.watchlist
            ? normalizeWatchlist(partial.watchlist)
            : get().watchlist,
          predictions: partial.predictions
            ? normalizePredictions(partial.predictions)
            : get().predictions,
        }),
    }),
    {
      name: STORAGE_KEY,
      version: 5,
      storage: createJSONStorage(() => syncingStorage),
      partialize: (state) => ({
        platformNameAr: state.platformNameAr,
        platformNameEn: state.platformNameEn,
        subtitleAr: state.subtitleAr,
        subtitleEn: state.subtitleEn,
        usdToLydRate: state.usdToLydRate,
        locale: state.locale,
        theme: state.theme,
        watchlist: state.watchlist,
        predictions: state.predictions,
      }),
      migrate: (persisted) => {
        const state = (persisted ?? {}) as Record<string, unknown> &
          Partial<PlatformState> & {
            platformName?: string;
            heroSubtitle?: string;
          };

        return {
          platformNameAr:
            state.platformNameAr || state.platformName || "بورصة ليبيا",
          platformNameEn: state.platformNameEn || "Libya Bourse",
          subtitleAr:
            state.subtitleAr ||
            state.heroSubtitle ||
            "منصة عربية لمتابعة الأسهم العالمية مع ملاحظات وتوقعات السوق",
          subtitleEn:
            state.subtitleEn ||
            "An Arabic platform for global stocks with live market notes and predictions",
          usdToLydRate:
            typeof state.usdToLydRate === "number" ? state.usdToLydRate : 7.5,
          locale: state.locale === "en" ? "en" : "ar",
          theme: state.theme === "dark" ? "dark" : "light",
          watchlist: normalizeWatchlist(state.watchlist),
          predictions: normalizePredictions(state.predictions),
        };
      },
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        if (!state.watchlist || state.watchlist.length === 0) {
          state.watchlist = createDefaultWatchlist();
        }
        state.setHasHydrated(true);
      },
    }
  )
);

export function subscribePlatformStorageSync() {
  if (typeof window === "undefined") return () => {};

  const applyFromLocalStorage = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { state?: Partial<PlatformState> };
      if (parsed.state) {
        usePlatformStore.getState().replaceFromStorage(parsed.state);
      }
    } catch {
      // ignore malformed payloads
    }
  };

  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    applyFromLocalStorage();
  };

  const onCustomSync = () => {
    // Same-tab / custom listeners: re-read persisted snapshot if needed.
    // Zustand subscribers already update; this keeps external listeners in sync.
  };

  window.addEventListener("storage", onStorage);
  window.addEventListener(PLATFORM_SYNC_EVENT, onCustomSync);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(PLATFORM_SYNC_EVENT, onCustomSync);
  };
}

export function getActiveWatchlist(watchlist: WatchlistStock[]) {
  return watchlist.filter((item) => item.isActive);
}

export function getActivePredictions(predictions: MarketPrediction[]) {
  return predictions.filter((item) => item.isActive);
}

export function isGeneralPrediction(symbol: string) {
  return !symbol || symbol.toUpperCase() === GENERAL_MARKET_SYMBOL;
}

export function localizedPlatformName(
  state: Pick<PlatformState, "locale" | "platformNameAr" | "platformNameEn">
) {
  return state.locale === "en" ? state.platformNameEn : state.platformNameAr;
}

export function localizedSubtitle(
  state: Pick<PlatformState, "locale" | "subtitleAr" | "subtitleEn">
) {
  return state.locale === "en" ? state.subtitleEn : state.subtitleAr;
}
