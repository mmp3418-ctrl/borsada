import { supabase } from "@/lib/supabase";
import type {
  MarketPrediction,
  PlatformSettings,
  SignalDirection,
  WatchlistStock,
} from "@/store/usePlatformStore";

type SettingsRow = {
  platform_name_ar: string;
  platform_name_en: string;
  subtitle_ar: string;
  subtitle_en: string;
  usd_to_lyd_rate: number | string;
  news_enabled: boolean;
};

type StockRow = {
  id: string;
  symbol: string;
  name_ar: string;
  name_en: string;
  is_active: boolean;
};

type NoteRow = {
  id: string;
  symbol: string;
  name_ar: string;
  name_en: string;
  title_ar: string;
  title_en: string;
  signal: SignalDirection;
  entry_price: number | string;
  target_price: number | string;
  stop_loss: number | string;
  note_ar: string;
  note_en: string;
  is_active: boolean;
  updated_at: string;
};

function mapSettings(row: SettingsRow): PlatformSettings {
  return {
    platformNameAr: row.platform_name_ar,
    platformNameEn: row.platform_name_en,
    subtitleAr: row.subtitle_ar,
    subtitleEn: row.subtitle_en,
    usdToLydRate: Number(row.usd_to_lyd_rate) || 7.5,
    newsEnabled: row.news_enabled !== false,
  };
}

function mapStock(row: StockRow): WatchlistStock {
  return {
    id: row.id,
    symbol: row.symbol,
    nameAr: row.name_ar,
    nameEn: row.name_en,
    isActive: row.is_active !== false,
  };
}

function mapNote(row: NoteRow): MarketPrediction {
  return {
    id: row.id,
    symbol: row.symbol,
    nameAr: row.name_ar,
    nameEn: row.name_en,
    titleAr: row.title_ar || "",
    titleEn: row.title_en || "",
    signal: row.signal,
    entryPrice: Number(row.entry_price) || 0,
    targetPrice: Number(row.target_price) || 0,
    stopLoss: Number(row.stop_loss) || 0,
    noteAr: row.note_ar || "",
    noteEn: row.note_en || "",
    isActive: row.is_active !== false,
    updatedAt: row.updated_at,
  };
}

export async function fetchPlatformSnapshot(): Promise<{
  settings: PlatformSettings | null;
  stocks: WatchlistStock[];
  predictions: MarketPrediction[];
  hiddenNewsIds: string[];
}> {
  const [settingsRes, stocksRes, notesRes, hiddenRes] = await Promise.all([
    supabase.from("platform_settings").select("*").eq("id", 1).maybeSingle(),
    supabase.from("stocks").select("*").order("symbol", { ascending: true }),
    supabase
      .from("market_notes")
      .select("*")
      .order("updated_at", { ascending: false }),
    supabase.from("hidden_news").select("news_id"),
  ]);

  if (settingsRes.error) throw settingsRes.error;
  if (stocksRes.error) throw stocksRes.error;
  if (notesRes.error) throw notesRes.error;
  if (hiddenRes.error) throw hiddenRes.error;

  return {
    settings: settingsRes.data ? mapSettings(settingsRes.data as SettingsRow) : null,
    stocks: ((stocksRes.data || []) as StockRow[]).map(mapStock),
    predictions: ((notesRes.data || []) as NoteRow[]).map(mapNote),
    hiddenNewsIds: ((hiddenRes.data || []) as Array<{ news_id: string }>).map(
      (row) => row.news_id
    ),
  };
}

export async function savePlatformSettings(settings: PlatformSettings) {
  const { error } = await supabase.from("platform_settings").upsert(
    {
      id: 1,
      platform_name_ar: settings.platformNameAr,
      platform_name_en: settings.platformNameEn,
      subtitle_ar: settings.subtitleAr,
      subtitle_en: settings.subtitleEn,
      usd_to_lyd_rate: settings.usdToLydRate,
      news_enabled: settings.newsEnabled,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );
  if (error) throw error;
}

export async function upsertStockRemote(stock: WatchlistStock) {
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      stock.id
    );

  const payload: Record<string, unknown> = {
    symbol: stock.symbol.toUpperCase(),
    name_ar: stock.nameAr,
    name_en: stock.nameEn,
    is_active: stock.isActive,
    updated_at: new Date().toISOString(),
  };
  if (isUuid) payload.id = stock.id;

  const { data, error } = await supabase
    .from("stocks")
    .upsert(payload, { onConflict: "symbol" })
    .select("*")
    .single();
  if (error) throw error;
  return mapStock(data as StockRow);
}

export async function deleteStockRemote(idOrSymbol: string) {
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      idOrSymbol
    );

  if (isUuid) {
    const { error } = await supabase
      .from("stocks")
      .delete()
      .eq("id", idOrSymbol);
    if (error) throw error;
    return;
  }

  const { error } = await supabase
    .from("stocks")
    .delete()
    .eq("symbol", idOrSymbol.toUpperCase());
  if (error) throw error;
}

export async function insertNoteRemote(
  note: Omit<MarketPrediction, "id" | "updatedAt">
) {
  const { data, error } = await supabase
    .from("market_notes")
    .insert({
      symbol: note.symbol.toUpperCase(),
      name_ar: note.nameAr,
      name_en: note.nameEn,
      title_ar: note.titleAr,
      title_en: note.titleEn,
      signal: note.signal,
      entry_price: note.entryPrice,
      target_price: note.targetPrice,
      stop_loss: note.stopLoss,
      note_ar: note.noteAr,
      note_en: note.noteEn,
      is_active: note.isActive,
      updated_at: new Date().toISOString(),
    })
    .select("*")
    .single();
  if (error) throw error;
  return mapNote(data as NoteRow);
}

export async function updateNoteRemote(
  id: string,
  patch: Partial<Omit<MarketPrediction, "id">>
) {
  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (patch.symbol !== undefined) payload.symbol = patch.symbol.toUpperCase();
  if (patch.nameAr !== undefined) payload.name_ar = patch.nameAr;
  if (patch.nameEn !== undefined) payload.name_en = patch.nameEn;
  if (patch.titleAr !== undefined) payload.title_ar = patch.titleAr;
  if (patch.titleEn !== undefined) payload.title_en = patch.titleEn;
  if (patch.signal !== undefined) payload.signal = patch.signal;
  if (patch.entryPrice !== undefined) payload.entry_price = patch.entryPrice;
  if (patch.targetPrice !== undefined) payload.target_price = patch.targetPrice;
  if (patch.stopLoss !== undefined) payload.stop_loss = patch.stopLoss;
  if (patch.noteAr !== undefined) payload.note_ar = patch.noteAr;
  if (patch.noteEn !== undefined) payload.note_en = patch.noteEn;
  if (patch.isActive !== undefined) payload.is_active = patch.isActive;

  const { data, error } = await supabase
    .from("market_notes")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return mapNote(data as NoteRow);
}

export async function deleteNoteRemote(id: string) {
  const { error } = await supabase.from("market_notes").delete().eq("id", id);
  if (error) throw error;
}

export async function hideNewsRemote(newsId: string) {
  const { error } = await supabase
    .from("hidden_news")
    .upsert({ news_id: newsId }, { onConflict: "news_id" });
  if (error) throw error;
}

export async function showNewsRemote(newsId: string) {
  const { error } = await supabase
    .from("hidden_news")
    .delete()
    .eq("news_id", newsId);
  if (error) throw error;
}

export function subscribePlatformRealtime(onChange: () => void) {
  const channel = supabase
    .channel("borsada-platform")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "platform_settings" },
      () => onChange()
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "stocks" },
      () => onChange()
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "market_notes" },
      () => onChange()
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "hidden_news" },
      () => onChange()
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
