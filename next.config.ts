import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep trailing-slash behavior identical locally and on Vercel.
  trailingSlash: false,

  // Cache Components + Partial Prefetching are powerful, but App Shell reuse
  // can make client navigations feel like the wrong route in production.
  // Prefer classic per-route rendering so / and /admin never share a shell.
  cacheComponents: false,

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  // Explicit: never redirect admin → home.
  async redirects() {
    return [
      {
        source: "/admin/",
        destination: "/admin",
        permanent: true,
      },
      {
        source: "/dashboard",
        destination: "/admin",
        permanent: false,
      },
      {
        source: "/dashboard/",
        destination: "/admin",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
