import {
  deleteNoteRemote,
  deleteStockRemote,
  fetchPlatformSnapshot,
  hideNewsRemote,
  insertNoteRemote,
  savePlatformSettings,
  showNewsRemote,
  subscribePlatformRealtime,
  updateNoteRemote,
  upsertStockRemote,
} from "@/lib/platformApi";
import {
  createDefaultWatchlist,
  dispatchPlatformSync,
  MarketPrediction,
  usePlatformStore,
  WatchlistStock,
} from "@/store/usePlatformStore";

function currentSettings() {
  const s = usePlatformStore.getState();
  return {
    platformNameAr: s.platformNameAr,
    platformNameEn: s.platformNameEn,
    subtitleAr: s.subtitleAr,
    subtitleEn: s.subtitleEn,
    usdToLydRate: s.usdToLydRate,
    newsEnabled: s.newsEnabled,
  };
}

export async function hydrateFromSupabase() {
  try {
    const snapshot = await fetchPlatformSnapshot();
    const state = usePlatformStore.getState();

    state.replaceFromStorage({
      ...(snapshot.settings || {}),
      watchlist:
        snapshot.stocks.length > 0 ? snapshot.stocks : state.watchlist,
      predictions: snapshot.predictions,
      hiddenNewsIds: snapshot.hiddenNewsIds,
    });

    if (snapshot.stocks.length === 0) {
      await Promise.all(
        createDefaultWatchlist().map((stock) => upsertStockRemote(stock))
      );
      const again = await fetchPlatformSnapshot();
      state.replaceFromStorage({
        watchlist: again.stocks.length > 0 ? again.stocks : createDefaultWatchlist(),
      });
    }

    if (!snapshot.settings) {
      await savePlatformSettings(currentSettings());
    }

    dispatchPlatformSync();
  } catch (error) {
    console.error("[supabase] hydrate failed", error);
  }
}

export function subscribeSupabasePlatformSync() {
  return subscribePlatformRealtime(() => {
    void hydrateFromSupabase();
  });
}

export async function pushSettings() {
  try {
    await savePlatformSettings(currentSettings());
  } catch (error) {
    console.error("[supabase] save settings failed", error);
  }
}

export async function pushStock(stock: WatchlistStock) {
  try {
    const saved = await upsertStockRemote(stock);
    const state = usePlatformStore.getState();
    state.replaceFromStorage({
      watchlist: state.watchlist.map((item) =>
        item.symbol === saved.symbol ? saved : item
      ),
    });
  } catch (error) {
    console.error("[supabase] upsert stock failed", error);
  }
}

export async function removeStockRemote(stock: WatchlistStock) {
  try {
    await deleteStockRemote(stock.symbol);
  } catch (error) {
    console.error("[supabase] delete stock failed", error);
  }
}

export async function pushNewNote(
  tempId: string,
  note: Omit<MarketPrediction, "id" | "updatedAt">
) {
  try {
    const saved = await insertNoteRemote(note);
    const state = usePlatformStore.getState();
    state.replaceFromStorage({
      predictions: state.predictions.map((item) =>
        item.id === tempId ? saved : item
      ),
    });
  } catch (error) {
    console.error("[supabase] insert note failed", error);
  }
}

export async function pushNoteUpdate(
  id: string,
  patch: Partial<Omit<MarketPrediction, "id">>
) {
  try {
    const saved = await updateNoteRemote(id, patch);
    const state = usePlatformStore.getState();
    state.replaceFromStorage({
      predictions: state.predictions.map((item) =>
        item.id === id ? saved : item
      ),
    });
  } catch (error) {
    console.error("[supabase] update note failed", error);
  }
}

export async function removeNoteRemote(id: string) {
  try {
    await deleteNoteRemote(id);
  } catch (error) {
    console.error("[supabase] delete note failed", error);
  }
}

export async function pushHideNews(id: string) {
  try {
    await hideNewsRemote(id);
  } catch (error) {
    console.error("[supabase] hide news failed", error);
  }
}

export async function pushShowNews(id: string) {
  try {
    await showNewsRemote(id);
  } catch (error) {
    console.error("[supabase] show news failed", error);
  }
}

export async function resetStocksRemote(defaults: WatchlistStock[]) {
  try {
    await Promise.all(defaults.map((stock) => upsertStockRemote(stock)));
    await hydrateFromSupabase();
  } catch (error) {
    console.error("[supabase] reset stocks failed", error);
  }
}
