import { createFileRoute, Link } from "@tanstack/react-router";
import { Logo } from "@/components/shell";
import { LanguageBar, useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/app/")({
  head: () => ({
    meta: [
      { title: "GramVaidya AI — Demo Hub" },
      { name: "description", content: "Interactive demo of GramVaidya AI: multilingual triage, pill scanner, community feed and blink tracker." },
    ],
  }),
  component: AppHub,
});

function AppHub() {
  const { t } = useI18n();
  const tiles = [
    { tag: "🎙️", title: t("feat_triage"), subtitle: t("feat_triage_desc"), href: "/app/triage" as const, color: "bg-saffron/40" },
    { tag: "💊", title: t("feat_scanner"), subtitle: t("feat_scanner_desc"), href: "/app/scanner" as const, color: "bg-terracotta/30" },
    { tag: "लोक", title: t("feat_feed"), subtitle: t("feat_feed_desc"), href: "/app/feed" as const, color: "bg-forest/25" },
    { tag: "👁️", title: t("feat_blink"), subtitle: t("feat_blink_desc"), href: "/app/blink" as const, color: "bg-clay" },
  ];
  return (
    <div className="min-h-screen bg-background paper-texture">
      <LanguageBar />
      <header className="border-b border-border bg-cream/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Logo />
          <Link to="/" className="text-sm text-muted-foreground hover:text-ink">← {t("nav_home")}</Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12">
        <div className="mb-12 max-w-2xl">
          <p className="font-display text-xs uppercase tracking-[0.3em] text-terracotta">{t("hub_eyebrow")}</p>
          <h1 className="mt-3 font-display text-4xl font-bold text-ink md:text-5xl">{t("hub_title")}</h1>
          <p className="mt-3 text-muted-foreground">{t("hub_lede")}</p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {tiles.map((tile) => (
            <Link key={tile.title} to={tile.href} className="group rounded-3xl border-2 border-ink bg-card p-8 transition hover:-translate-y-1 hover:block-shadow">
              <div className={`inline-grid h-16 w-16 place-items-center rounded-2xl ${tile.color} font-display text-3xl font-bold text-ink`}>{tile.tag}</div>
              <h2 className="mt-6 font-display text-3xl font-bold text-ink">{tile.title}</h2>
              <p className="mt-2 text-muted-foreground">{tile.subtitle}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-terracotta">
                {t("open")} <span className="transition group-hover:translate-x-1">→</span>
              </span>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
