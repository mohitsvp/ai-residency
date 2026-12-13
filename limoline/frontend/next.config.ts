import type { NextConfig } from "next";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const nextConfig: NextConfig = {
  // The browser only talks to /api/* on the frontend's own origin; Next forwards it to FastAPI.
  // This keeps the auth cookie first-party (works on Vercel + Render with SameSite=Lax).
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/:path*` }];
  },
  images: {
    // Mock catalog photos come from DummyJSON's CDN
    remotePatterns: [{ protocol: "https", hostname: "cdn.dummyjson.com", pathname: "/**" }],
  },
  cacheComponents: true,
  partialPrefetching: true,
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
