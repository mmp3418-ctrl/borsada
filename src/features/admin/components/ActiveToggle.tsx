"use client";

export function ActiveToggle({
  checked,
  onChange,
  activeLabel = "Active",
  inactiveLabel = "Hidden",
}: {
  checked: boolean;
  onChange: () => void;
  activeLabel?: string;
  inactiveLabel?: string;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2 text-sm font-semibold">
      <span>{checked ? activeLabel : inactiveLabel}</span>
      <button
        type="button"
        role="switch"
        dir="ltr"
        aria-checked={checked}
        onClick={onChange}
        className={`relative h-6 w-11 rounded-full transition ${
          checked ? "bg-[var(--accent)]" : "bg-[var(--border)]"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${
            checked ? "left-5" : "left-0.5"
          }`}
        />
      </button>
    </label>
  );
}
