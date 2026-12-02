"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Code2 } from "lucide-react";

export function RawJsonInspector({
  title,
  data,
  locale,
}: {
  title: string;
  data: unknown;
  locale: "ar" | "en";
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-sm font-semibold"
      >
        <span className="inline-flex items-center gap-2">
          <Code2 size={16} className="text-[var(--secondary)]" />
          {title}
        </span>
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {open ? (
        <pre
          dir="ltr"
          className="max-h-72 overflow-auto border-t border-[var(--border)] px-4 py-3 text-left text-xs leading-6 text-[var(--muted)]"
        >
          {JSON.stringify(data, null, 2) ||
            (locale === "ar" ? "لا توجد بيانات" : "No data")}
        </pre>
      ) : null}
    </div>
  );
}
