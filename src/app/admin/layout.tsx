import type { ReactNode } from "react";

/**
 * Isolated admin chrome — no main-site header/footer/layout composition.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="admin-shell min-h-dvh bg-[var(--background)] text-[var(--foreground)]">
      {children}
    </div>
  );
}
