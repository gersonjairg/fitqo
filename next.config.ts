import type { NextConfig } from "next";

/**
 * Content Security Policy. Report-only for now: violations show in the browser
 * console without breaking anything. Enforce it (rename the header to
 * Content-Security-Policy) once Google/Facebook sign-in, passkeys, photos and
 * the landing are checked on staging with no violations. 'unsafe-inline' stays
 * for scripts: nonces would force dynamic rendering of every page.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  // S3 photos (presigned), local previews, the GitHub avatar on the landing.
  "img-src 'self' data: blob: https://*.amazonaws.com https://github.com https://avatars.githubusercontent.com",
  "font-src 'self'",
  // AppSync (HTTPS + realtime), Cognito, S3 uploads.
  // Google/Facebook profile photos are fetched once to copy them to storage.
  "connect-src 'self' https://*.amazonaws.com wss://*.amazonaws.com https://*.amazoncognito.com https://*.googleusercontent.com https://*.fbcdn.net https://*.fbsbx.com https://graph.facebook.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self' https://*.amazoncognito.com",
  "object-src 'none'",
].join("; ");

const SECURITY_HEADERS = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  // No embedding in other sites (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(self), microphone=(), geolocation=(), payment=(), usb=(), publickey-credentials-get=(self), publickey-credentials-create=(self)",
  },
  { key: "Content-Security-Policy-Report-Only", value: CSP },
];

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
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
