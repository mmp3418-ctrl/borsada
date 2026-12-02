"use client";

import { AdminDashboard } from "@/admin/AdminDashboard";

/**
 * Standalone Admin Dashboard route — never mounts the main website.
 * Open at: /admin
 */
export default function AdminPage() {
  return (
    <div data-admin-root="true" className="min-h-dvh">
      <AdminDashboard />
    </div>
  );
}
