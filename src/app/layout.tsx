import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/brand-mark";
import { LanguageSwitcher } from "@/components/language-switcher";
import { SiteNav } from "@/components/site-nav";
import { golosText, literata } from "@/lib/fonts";
import { getServerLang, getServerMessages } from "@/lib/i18n-server";
import { LangProvider } from "@/lib/i18n-client";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

// Nonce-based CSP forces a fresh render per request.
export const instant = false;

const siteUrl = getSiteUrl();

export async function generateMetadata(): Promise<Metadata> {
  const messages = await getServerMessages();
  const lang = await getServerLang();
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: messages.meta.title,
      template: `%s · ${messages.common.appName}`,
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
  const navItems = [
    { href: "/abiturient", label: messages.nav.admission },
    { href: "/budget", label: messages.nav.budget },
    { href: "/food", label: messages.nav.food },
    { href: "/cities", label: messages.nav.cities },
    { href: "/favorites", label: messages.nav.favorites },
    { href: "/compare", label: messages.nav.compare },
  ];

  return (
    <html
      lang={lang}
      data-scroll-behavior="smooth"
      className={`${golosText.variable} ${literata.variable}`}
    >
      <body className="flex min-h-screen flex-col antialiased">
        <LangProvider initialLang={lang}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-paper focus:px-4 focus:py-2"
          >
            {messages.nav.skipToContent}
          </a>
          <header className="site-header">
            <div className="mx-auto flex max-w-[var(--app-content-width)] flex-col gap-3 px-6 py-4">
              <Link href="/" className="flex w-fit items-center gap-3 text-text">
                <BrandMark className="size-8 text-text" />
                <span className="font-display text-xl tracking-tight">
                  {messages.common.appName}
                </span>
              </Link>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <SiteNav items={navItems} label={messages.nav.mainNavigation} />
                <LanguageSwitcher />
              </div>
            </div>
          </header>
          <div className="flex-1">{children}</div>
          <footer className="site-footer">
            <div className="mx-auto flex max-w-[var(--app-content-width)] flex-col gap-3 px-6 py-6 text-sm text-muted sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <BrandMark className="size-6 text-text" />
                <div>
                  <p className="font-display text-text">{messages.common.appName}</p>
                  <p className="mt-1 text-xs">{messages.common.footerNote}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                <Link className="text-link" href="/about">
                  {messages.nav.about}
                </Link>
                <Link className="text-link" href="/privacy">
                  {messages.privacy.title}
                </Link>
                <Link className="text-link" href="/disclaimer">
                  {messages.disclaimer.title}
                </Link>
                <a className="text-link" href={`mailto:${messages.common.contact}`}>
                  {messages.common.contact}
                </a>
              </div>
            </div>
          </footer>
        </LangProvider>
      </body>
    </html>
  );
}
