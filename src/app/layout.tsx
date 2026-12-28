import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/brand-mark";
import { LanguageSwitcher } from "@/components/language-switcher";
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
          <header className="border-b border-line bg-paper">
            <div className="mx-auto flex max-w-[var(--app-content-width)] flex-col gap-3 px-6 py-4">
              <Link href="/" className="flex w-fit items-center gap-3 text-text">
                <BrandMark className="size-8 text-text" />
                <span className="font-display text-xl tracking-tight">
                  {messages.common.appName}
                </span>
              </Link>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <nav aria-label={messages.nav.mainNavigation}>
                  <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                    {navItems.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className="inline-flex min-h-11 items-center text-muted hover:text-text"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
                <LanguageSwitcher />
              </div>
            </div>
          </header>
          <div className="flex-1">{children}</div>
          <footer className="border-t border-line bg-paper">
            <div className="mx-auto flex max-w-[var(--app-content-width)] flex-col gap-3 px-6 py-6 text-sm text-muted sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <p className="font-display text-text">{messages.common.appName}</p>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                <Link href="/about">{messages.nav.about}</Link>
                <Link href="/privacy">{messages.privacy.title}</Link>
                <Link href="/disclaimer">{messages.disclaimer.title}</Link>
                <a href={`mailto:${messages.common.contact}`}>{messages.common.contact}</a>
              </div>
            </div>
          </footer>
        </LangProvider>
      </body>
    </html>
  );
}
