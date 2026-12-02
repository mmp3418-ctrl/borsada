import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "لوحة التحكم | Admin Dashboard",
  description:
    "Admin management for stocks, analysis notes, news visibility, and platform settings",
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Isolated admin chrome — no main-site header/footer/HomePage composition.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div
      data-shell="admin"
      className="admin-shell min-h-dvh bg-[var(--background)] text-[var(--foreground)]"
    >
      {children}
    </div>
  );
}
