import { afterEach, describe, expect, it } from "vitest";
import { getSiteUrl } from "../../src/lib/site-url";

const original = {
  site: process.env.NEXT_PUBLIC_SITE_URL,
  production: process.env.VERCEL_PROJECT_PRODUCTION_URL,
  vercel: process.env.VERCEL_URL,
};

afterEach(() => {
  if (original.site === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
  else process.env.NEXT_PUBLIC_SITE_URL = original.site;
  if (original.production === undefined) delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
  else process.env.VERCEL_PROJECT_PRODUCTION_URL = original.production;
  if (original.vercel === undefined) delete process.env.VERCEL_URL;
  else process.env.VERCEL_URL = original.vercel;
});

describe("getSiteUrl", () => {
  it("never returns localhost for canonical URLs", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "http://localhost:3000";
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    delete process.env.VERCEL_URL;
    expect(getSiteUrl()).toBe("https://saveupstud.vercel.app");
    expect(getSiteUrl()).not.toContain("localhost");
  });
});
