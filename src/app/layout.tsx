import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import type { ReactNode } from "react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { getServerLang, getServerMessages } from "@/lib/i18n-server";
import { LangProvider } from "@/lib/i18n-client";
import "./globals.css";

// Nonce-based CSP forces a fresh render per request.
export const instant = false;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function generateMetadata(): Promise<Metadata> {
  const messages = await getServerMessages();
  const lang = await getServerLang();
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: messages.meta.title,
      template: `%s — ${messages.common.appName}`,
    },
    description: messages.meta.description,
    applicationName: messages.common.appName,
    manifest: "/manifest.webmanifest",
    icons: { icon: "/icon.svg" },
    openGraph: {
      type: "website",
      locale: lang === "kk" ? "kk_KZ" : "ru_RU",
      siteName: messages.common.appName,
      title: messages.meta.title,
      description: messages.meta.description,
      url: siteUrl,
    },
    twitter: {
      card: "summary",
      title: messages.meta.title,
      description: messages.meta.description,
    },
    robots: { index: true, follow: true },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Nonce-based CSP requires a fresh render for every request.
  await connection();
  const lang = await getServerLang();
  const messages = await getServerMessages();
  return (
    <html lang={lang} data-scroll-behavior="smooth">
      <body className="flex min-h-screen flex-col antialiased">
        <LangProvider initialLang={lang}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-bg focus:px-4 focus:py-2"
          >
            {messages.nav.skipToContent}
          </a>
          <header className="border-b border-line">
            <nav
              aria-label={messages.nav.mainNavigation}
              className="mx-auto flex max-w-[var(--app-content-width)] flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4"
            >
              <Link href="/" className="font-semibold">
                {messages.common.appName}
              </Link>
              <ul className="flex flex-wrap gap-4 text-sm">
                <li>
                  <Link href="/abiturient">{messages.nav.admission}</Link>
                </li>
                <li>
                  <Link href="/budget">{messages.nav.budget}</Link>
                </li>
                <li>
                  <Link href="/food">{messages.nav.food}</Link>
                </li>
                <li>
                  <Link href="/cities">{messages.nav.cities}</Link>
                </li>
                <li>
                  <Link href="/favorites">{messages.nav.favorites}</Link>
                </li>
                <li>
                  <Link href="/compare">{messages.nav.compare}</Link>
                </li>
              </ul>
              <LanguageSwitcher />
            </nav>
          </header>
          <div className="flex-1">{children}</div>
          <footer className="border-t border-line">
            <div className="mx-auto flex max-w-[var(--app-content-width)] flex-wrap gap-x-6 gap-y-2 px-6 py-6 text-sm text-muted">
              <Link href="/about">{messages.nav.about}</Link>
              <Link href="/privacy">{messages.privacy.title}</Link>
              <Link href="/disclaimer">{messages.disclaimer.title}</Link>
              <a href={`mailto:${messages.common.contact}`}>{messages.common.contact}</a>
            </div>
          </footer>
        </LangProvider>
      </body>
    </html>
  );
}
