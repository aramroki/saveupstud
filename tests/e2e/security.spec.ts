import { test, expect } from "@playwright/test";

test("security headers are present and strict", async ({ request }) => {
  const response = await request.get("/");
  expect(response.status()).toBe(200);

  const headers = response.headers();
  const csp = headers["content-security-policy"] ?? "";
  expect(csp).toContain("default-src 'self'");
  expect(csp).toContain("'nonce-");
  expect(csp).toContain("'strict-dynamic'");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).toContain("object-src 'none'");
  expect(csp).not.toContain("*.supabase.co");

  expect(headers["strict-transport-security"]).toContain("max-age=");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["permissions-policy"]).toContain("camera=()");
  expect(headers["cross-origin-opener-policy"]).toBe("same-origin");
  expect(headers["cross-origin-resource-policy"]).toBe("same-origin");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test("health endpoint works without sensitive data", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.status()).toBe(200);
  const body = (await response.json()) as Record<string, string>;
  expect(body.status).toBe("ok");
  expect(Object.keys(body).sort()).toEqual(["status", "time"]);
  expect(response.headers()["x-content-type-options"]).toBe("nosniff");
  expect(Number(response.headers()["ratelimit-limit"])).toBeGreaterThan(0);
});

test("ordinary page traffic is not rate limited", async ({ request }) => {
  const response = await request.get("/");
  expect(response.status()).toBe(200);
  expect(Number(response.headers()["ratelimit-remaining"])).toBeGreaterThan(0);
});
