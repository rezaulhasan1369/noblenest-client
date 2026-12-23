import type { NextConfig } from "next";
import { getApiBaseUrl } from "./src/lib/env";

getApiBaseUrl();

// Baseline response hardening. Deliberately no script-src/style-src: Next.js inline bootstrap scripts and the
// Better Auth / Google redirect flow must keep working; these directives only restrict framing, <base> and plugins.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
];

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  poweredByHeader: false,
  images: {
    localPatterns: [
      { pathname: "/**", search: "" },
      { pathname: "/event-images/optimized/14-youth-digital-skills-workshop-khulna.webp", search: "?v=c889a67a6200" },
    ],
  },
  // The local auth origin uses 127.0.0.1; next dev otherwise starts as localhost.
  allowedDevOrigins: ["127.0.0.1"],
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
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
