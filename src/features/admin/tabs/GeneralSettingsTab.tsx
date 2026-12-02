"use client";

import { FormEvent, useEffect, useState } from "react";
import { Save } from "lucide-react";
import { t } from "@/lib/i18n";
import { usePlatformStore } from "@/store/usePlatformStore";

export function GeneralSettingsTab({
  onNotify,
}: {
  onNotify: (message: string, type?: "success" | "error") => void;
}) {
  const locale = usePlatformStore((s) => s.locale);
  const copy = t(locale);
  const platformNameAr = usePlatformStore((s) => s.platformNameAr);
  const platformNameEn = usePlatformStore((s) => s.platformNameEn);
  const subtitleAr = usePlatformStore((s) => s.subtitleAr);
  const subtitleEn = usePlatformStore((s) => s.subtitleEn);
  const usdToLydRate = usePlatformStore((s) => s.usdToLydRate);
  const updateSettings = usePlatformStore((s) => s.updateSettings);

  const [nameAr, setNameAr] = useState(platformNameAr);
  const [nameEn, setNameEn] = useState(platformNameEn);
  const [subAr, setSubAr] = useState(subtitleAr);
  const [subEn, setSubEn] = useState(subtitleEn);
  const [rate, setRate] = useState(String(usdToLydRate));

  useEffect(() => {
    setNameAr(platformNameAr);
    setNameEn(platformNameEn);
    setSubAr(subtitleAr);
    setSubEn(subtitleEn);
    setRate(String(usdToLydRate));
  }, [platformNameAr, platformNameEn, subtitleAr, subtitleEn, usdToLydRate]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsedRate = Number(rate);
    if (
      !nameAr.trim() ||
      !nameEn.trim() ||
      !subAr.trim() ||
      !subEn.trim() ||
      Number.isNaN(parsedRate) ||
      parsedRate <= 0
    ) {
      onNotify(copy.requiredFields, "error");
      return;
    }

    updateSettings({
      platformNameAr: nameAr.trim(),
      platformNameEn: nameEn.trim(),
      subtitleAr: subAr.trim(),
      subtitleEn: subEn.trim(),
      usdToLydRate: parsedRate,
    });
    onNotify(copy.settingsSaved, "success");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="admin-card fade-up mx-auto max-w-2xl space-y-5 p-5 sm:p-6"
    >
      <div>
        <h2 className="text-xl font-bold">{copy.generalSettings}</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">{copy.syncHint}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="admin-label" htmlFor="name-ar">
            {copy.platformNameAr}
          </label>
          <input
            id="name-ar"
            className="admin-input"
            value={nameAr}
            onChange={(e) => setNameAr(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="admin-label" htmlFor="name-en">
            {copy.platformNameEn}
          </label>
          <input
            id="name-en"
            dir="ltr"
            className="admin-input text-left"
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            required
          />
        </div>
      </div>

      <div>
        <label className="admin-label" htmlFor="sub-ar">
          {copy.subtitleAr}
        </label>
        <textarea
          id="sub-ar"
          className="admin-input min-h-24 resize-y"
          value={subAr}
          onChange={(e) => setSubAr(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="admin-label" htmlFor="sub-en">
          {copy.subtitleEn}
        </label>
        <textarea
          id="sub-en"
          dir="ltr"
          className="admin-input min-h-24 resize-y text-left"
          value={subEn}
          onChange={(e) => setSubEn(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="admin-label" htmlFor="usd-rate">
          {copy.usdRate}
        </label>
        <input
          id="usd-rate"
          type="number"
          step="0.01"
          min="0.01"
          dir="ltr"
          className="admin-input text-left tabular-nums"
          value={rate}
          onChange={(e) => setRate(e.target.value)}
          required
        />
      </div>

      <button type="submit" className="btn-primary">
        <Save size={18} />
        {copy.saveSettings}
      </button>
    </form>
  );
}
