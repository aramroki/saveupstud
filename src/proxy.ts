import { NextResponse, type NextRequest } from "next/server";
import { logRateLimitedRequest } from "@/lib/security/abuse-log";
import { assertNoPublicSecrets } from "@/lib/security/env";
import { apiRateLimiter, clientRateLimitKey, pageRateLimiter } from "@/lib/security/rate-limit";

function applySecurityHeaders(response: NextResponse, csp: string): void {
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  );
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  response.headers.set("Cross-Origin-Resource-Policy", "same-origin");
}

export function proxy(request: NextRequest) {
  assertNoPublicSecrets();

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV === "development";

  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' 'nonce-${nonce}'`,
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");

  const limiter = request.nextUrl.pathname.startsWith("/api/") ? apiRateLimiter : pageRateLimiter;
  const limit = limiter.take(clientRateLimitKey(request.headers));

  if (!limit.allowed) {
    logRateLimitedRequest(request.method, request.nextUrl.pathname);
    const blocked = new NextResponse("Too Many Requests", { status: 429 });
    applySecurityHeaders(blocked, csp);
    blocked.headers.set("Retry-After", String(limit.retryAfterSec));
    blocked.headers.set("RateLimit-Limit", String(limit.limit));
    blocked.headers.set("RateLimit-Remaining", "0");
    blocked.headers.set("Cache-Control", "no-store");
    return blocked;
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  applySecurityHeaders(response, csp);
  response.headers.set("RateLimit-Limit", String(limit.limit));
  response.headers.set("RateLimit-Remaining", String(limit.remaining));
  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|favicon.ico|icon.svg).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
