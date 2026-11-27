import type { NextConfig } from "next";

const apiOrigin = process.env.API_PROXY_URL
  ?? (process.env.VERCEL === "1" ? "https://maths.carschek.com" : "http://127.0.0.1:8000");

const nextConfig: NextConfig = {
  // Learner, parent, teacher, and admin responses are per user.
  // Caching them as static components would mix private data.
  cacheComponents: false,
  // The browser talks to this app. Next forwards API calls so the session cookie stays first-party.
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${apiOrigin}/api/:path*` },
      { source: "/sanctum/:path*", destination: `${apiOrigin}/sanctum/:path*` },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
