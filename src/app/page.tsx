import { HomePage } from "@/site/HomePage";

/**
 * Main public website only. Admin lives exclusively at /admin.
 */
export default function Home() {
  return (
    <main data-site-root="true" data-route="site" className="min-h-dvh">
      <HomePage />
    </main>
  );
}
