import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { LanguageBar, useI18n } from "@/lib/i18n";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`flex items-center gap-2 ${className}`}>
      <span className="grid h-9 w-9 place-items-center rounded-full bg-terracotta text-cream font-display text-lg font-bold">
        ग
      </span>
      <span className="font-display text-xl font-bold tracking-tight text-ink">
        GramVaidya<span className="text-terracotta"> AI</span>
      </span>
    </Link>
  );
}

export function PageShell({ children, title, subtitle }: { children: ReactNode; title: string; subtitle?: string }) {
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-background paper-texture">
      <LanguageBar />
      <header className="border-b border-border bg-cream/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Logo />
          <nav className="flex gap-1 text-sm">
            <Link to="/app" className="rounded-md px-3 py-1.5 hover:bg-clay [&.active]:bg-clay [&.active]:font-semibold">{t("nav_demo")}</Link>
            <Link to="/" className="rounded-md px-3 py-1.5 hover:bg-clay">{t("nav_home")}</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-8">
          <Link to="/app" className="text-sm text-terracotta hover:underline">{t("nav_back")}</Link>
          <h1 className="mt-2 text-4xl font-bold text-ink md:text-5xl">{title}</h1>
          {subtitle && <p className="mt-2 max-w-2xl text-muted-foreground">{subtitle}</p>}
        </div>
        {children}
      </main>
    </div>
  );
}
