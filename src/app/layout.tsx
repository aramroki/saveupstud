import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import messages from "@/messages/ru.json";
import "./globals.css";

export const metadata: Metadata = {
  title: messages.meta.title,
  description: messages.meta.description,
  applicationName: messages.common.appName,
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" data-scroll-behavior="smooth">
      <body className="min-h-screen antialiased">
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
                <Link href="/favorites">{messages.nav.favorites}</Link>
              </li>
              <li>
                <Link href="/compare">{messages.nav.compare}</Link>
              </li>
            </ul>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
