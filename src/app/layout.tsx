import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { profile } from "@/profile";
import { resolvedTheme } from "@/theme";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: `${profile.displayName} — Decision Services`,
  description: profile.tagline,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const theme = resolvedTheme();
  // Your palette and fonts become CSS variables here; globals.css maps them
  // into Tailwind utilities. One theme file, zero CSS edits.
  const themeVars = {
    "--paper": theme.paper,
    "--surface": theme.surface,
    "--ink": theme.ink,
    "--muted": theme.muted,
    "--line": theme.line,
    "--accent": theme.accent,
    "--accent-ink": theme.accentInk,
    "--heading-font": theme.headingFont,
    "--body-font": theme.bodyFont,
  } as CSSProperties;

  return (
    <html lang="en" className={fontVariables} style={themeVars}>
      <body className="flex min-h-screen flex-col overflow-x-hidden">
        <header className="border-b border-line bg-surface">
          <div className="mx-auto flex w-full max-w-5xl items-baseline justify-between gap-4 px-4 py-4 sm:px-6 sm:py-5">
            <Link href="/" className="font-heading text-base font-bold tracking-tight sm:text-lg">
              {profile.displayName}
            </Link>
            <nav className="flex flex-wrap justify-end gap-4 text-sm font-medium text-muted sm:gap-5">
              <Link href="/" className="min-h-10 inline-flex items-center transition hover:text-accent">
                Home
              </Link>
              <Link href="/about" className="min-h-10 inline-flex items-center transition hover:text-accent">
                About
              </Link>
            </nav>
          </div>
        </header>
        <div className="flex-1">{children}</div>
        <footer className="border-t border-line">
          <div className="mx-auto w-full max-w-5xl px-4 py-5 text-sm text-muted sm:px-6 sm:py-6">
            <p>
              {profile.displayName} · a portfolio of decision services ·{" "}
              <span className="text-accent">Good Decisions at Any Scale</span>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
