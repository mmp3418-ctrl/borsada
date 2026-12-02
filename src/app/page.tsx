import { HomePage } from "@/site/HomePage";

/**
 * Main public website only. Admin lives exclusively at /admin.
 */
export default function Home() {
  return (
    <div data-site-root="true" className="min-h-dvh">
      <HomePage />
    </div>
  );
}
