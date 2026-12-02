"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  NotebookPen,
  Settings2,
  TrendingUp,
  X,
} from "lucide-react";
import { AdminLogin } from "@/admin/AdminLogin";
import { AdminToast, ToastState } from "@/admin/components/AdminToast";
import { LocaleToggle } from "@/admin/components/LocaleToggle";
import { ThemeToggle } from "@/admin/components/ThemeToggle";
import { isAdminLoggedIn, logoutAdmin } from "@/admin/lib/adminAuth";
import { GeneralSettingsTab } from "@/admin/tabs/GeneralSettingsTab";
import { NewsManagerTab } from "@/admin/tabs/NewsManagerTab";
import { PredictionsManagerTab } from "@/admin/tabs/PredictionsManagerTab";
import { WatchlistManagerTab } from "@/admin/tabs/WatchlistManagerTab";
import { t } from "@/lib/i18n";
import {
  localizedPlatformName,
  usePlatformStore,
} from "@/store/usePlatformStore";

type AdminTab = "watchlist" | "predictions" | "news" | "settings";

function subscribeAdminSession(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("borsada-admin-session", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("borsada-admin-session", onStoreChange);
  };
}

function getAdminSessionSnapshot() {
  return isAdminLoggedIn();
}

function getAdminSessionServerSnapshot() {
  return false;
}

export function AdminDashboard() {
  const authed = useSyncExternalStore(
    subscribeAdminSession,
    getAdminSessionSnapshot,
    getAdminSessionServerSnapshot
  );
  const [tab, setTab] = useState<AdminTab>("watchlist");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [, bumpAuth] = useState(0);

  const locale = usePlatformStore((s) => s.locale);
  const copy = t(locale);
  const platformName = usePlatformStore((s) =>
    localizedPlatformName({
      locale: s.locale,
      platformNameAr: s.platformNameAr,
      platformNameEn: s.platformNameEn,
    })
  );

  const navItems: { id: AdminTab; label: string; icon: typeof Settings2 }[] = [
    { id: "watchlist", label: copy.tabWatchlist, icon: TrendingUp },
    { id: "predictions", label: copy.tabPredictions, icon: NotebookPen },
    { id: "news", label: copy.tabNews, icon: Newspaper },
    { id: "settings", label: copy.tabSettings, icon: Settings2 },
  ];

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = (message: string, type: "success" | "error" = "success") => {
    setToast({ type, message });
  };

  const refreshAuth = () => {
    bumpAuth((n) => n + 1);
    window.dispatchEvent(new Event("borsada-admin-session"));
  };

  const handleLogout = () => {
    logoutAdmin();
    refreshAuth();
    setTab("watchlist");
  };

  if (!authed) {
    return (
      <AdminLogin
        onSuccess={() => {
          refreshAuth();
        }}
      />
    );
  }

  return (
    <div className="min-h-dvh lg:flex">
      {sidebarOpen ? (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 start-0 z-50 flex w-80 flex-col bg-[var(--sidebar)] text-[var(--sidebar-text)] transition-transform duration-250 lg:static lg:translate-x-0 ${
          sidebarOpen
            ? "translate-x-0"
            : "ltr:-translate-x-full rtl:translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--turquoise-bright)]/20 text-[var(--turquoise-bright)]">
              <LayoutDashboard size={20} />
            </div>
            <div>
              <p className="text-sm font-bold">{copy.dashboard}</p>
              <p className="text-xs text-[var(--sidebar-muted)]">{platformName}</p>
            </div>
          </div>
          <button
            type="button"
            className="rounded-lg p-2 hover:bg-white/10 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-[var(--turquoise)]/25 text-[var(--turquoise-bright)]"
                    : "text-[var(--sidebar-muted)] hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={18} className="shrink-0" />
                <span className="text-start leading-6">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-orange-300 transition hover:bg-orange-500/10"
          >
            <LogOut size={18} />
            {copy.logout}
          </button>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--background)_90%,transparent)] px-4 py-3 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <div>
              <h1 className="text-base font-bold sm:text-lg">
                {navItems.find((n) => n.id === tab)?.label}
              </h1>
              <p className="hidden text-xs text-[var(--muted)] sm:block">
                {copy.syncHint}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LocaleToggle />
            <ThemeToggle />
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-semibold transition hover:bg-[var(--surface-hover)]"
              title="/ → main website"
            >
              <ExternalLink size={15} />
              <span className="hidden sm:inline">{copy.previewSite}</span>
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="hidden h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-semibold hover:bg-[var(--surface-hover)] sm:inline-flex"
            >
              <LogOut size={15} />
              {copy.exit}
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {tab === "watchlist" ? (
            <WatchlistManagerTab onNotify={notify} />
          ) : null}
          {tab === "predictions" ? (
            <PredictionsManagerTab onNotify={notify} />
          ) : null}
          {tab === "news" ? <NewsManagerTab onNotify={notify} /> : null}
          {tab === "settings" ? (
            <GeneralSettingsTab onNotify={notify} />
          ) : null}
        </main>
      </div>

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
