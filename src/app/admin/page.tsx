import { AdminDashboard } from "@/admin/AdminDashboard";

/**
 * Production-safe Admin Dashboard entry.
 * Server Component page so the /admin route identity cannot collapse into `/`.
 * Open at: /admin
 */
export default function AdminPage() {
  return (
    <main data-admin-root="true" data-route="admin" className="min-h-dvh">
      {/* Server-rendered marker: proves this HTML is the admin route, not `/`. */}
      <p className="sr-only">Admin Dashboard route</p>
      <AdminDashboard />
    </main>
  );
}
