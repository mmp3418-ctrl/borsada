"use client";

import { FormEvent, useState } from "react";
import { LockKeyhole, TrendingUp } from "lucide-react";
import { LocaleToggle } from "@/admin/components/LocaleToggle";
import { ThemeToggle } from "@/admin/components/ThemeToggle";
import { DEMO_ADMIN, loginAdmin } from "@/admin/lib/adminAuth";
import { t } from "@/lib/i18n";
import { usePlatformStore } from "@/store/usePlatformStore";

export function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const locale = usePlatformStore((s) => s.locale);
  const copy = t(locale);
  const [email, setEmail] = useState<string>(DEMO_ADMIN.email);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    const ok = loginAdmin(email, password);
    setLoading(false);

    if (!ok) {
      setError(copy.loginError);
      return;
    }

    onSuccess();
  };

  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="absolute end-4 top-4 flex items-center gap-2">
        <LocaleToggle />
        <ThemeToggle />
      </div>

      <div className="admin-card fade-up w-full max-w-md p-6 sm:p-8">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <TrendingUp size={28} />
          </div>
          <h1 className="text-2xl font-extrabold">{copy.loginTitle}</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">{copy.loginSubtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="admin-label" htmlFor="admin-email">
              {copy.email}
            </label>
            <input
              id="admin-email"
              type="email"
              dir="ltr"
              className="admin-input text-left"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div>
            <label className="admin-label" htmlFor="admin-password">
              {copy.password}
            </label>
            <input
              id="admin-password"
              type="password"
              dir="ltr"
              className="admin-input text-left"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {error ? (
            <p className="rounded-xl bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">
              {error}
            </p>
          ) : null}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            <LockKeyhole size={18} />
            {loading ? copy.signingIn : copy.signIn}
          </button>
        </form>

        <p className="mt-5 rounded-xl bg-[var(--background)] px-3 py-3 text-center text-xs leading-6 text-[var(--muted)]">
          {copy.demoAccount}:
          <br />
          <span dir="ltr" className="font-semibold text-[var(--foreground)]">
            {DEMO_ADMIN.email} / {DEMO_ADMIN.password}
          </span>
        </p>
      </div>
    </div>
  );
}
