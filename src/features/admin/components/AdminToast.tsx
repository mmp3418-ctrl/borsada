"use client";

import { CheckCircle2, X, XCircle } from "lucide-react";

export type ToastState = {
  type: "success" | "error";
  message: string;
} | null;

export function AdminToast({
  toast,
  onClose,
}: {
  toast: ToastState;
  onClose: () => void;
}) {
  if (!toast) return null;

  const isSuccess = toast.type === "success";

  return (
    <div
      role="status"
      className={`toast-enter fixed bottom-5 start-1/2 z-[80] flex w-[min(92vw,420px)] -translate-x-1/2 items-start gap-3 rounded-2xl border px-4 py-3 shadow-[var(--card-shadow)] backdrop-blur-xl ${
        isSuccess
          ? "border-[var(--success)]/40 bg-[var(--surface)] text-[var(--foreground)]"
          : "border-[var(--danger)]/40 bg-[var(--surface)] text-[var(--foreground)]"
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 className="text-[var(--success)]" size={20} />
      ) : (
        <XCircle className="text-[var(--danger)]" size={20} />
      )}
      <p className="flex-1 text-sm font-semibold leading-6">{toast.message}</p>
      <button
        type="button"
        onClick={onClose}
        className="rounded-lg p-1 text-[var(--muted)] hover:bg-[var(--surface-hover)]"
        aria-label="Close"
      >
        <X size={16} />
      </button>
    </div>
  );
}
