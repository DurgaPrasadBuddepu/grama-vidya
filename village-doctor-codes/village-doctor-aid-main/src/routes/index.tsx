import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Logo } from "@/components/shell";
import { LanguageBar, useI18n } from "@/lib/i18n";
import hero from "@/assets/hero-village.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GramVaidya AI — Village Doctor for Rural India" },
      { name: "description", content: "Offline-first, multilingual, voice and vision-first healthcare for rural India. Hindi, English & Telugu triage, pill scanning, community feed, and eye-blink communication." },
      { property: "og:title", content: "GramVaidya AI — Village Doctor for Rural India" },
      { property: "og:description", content: "Edge-AI healthcare for the last mile. Voice triage, pill scanner, community feed, blink tracking." },
    ],
  }),
  component: Landing,
});

function Landing() {
  const { t } = useI18n();
  const features = [
    { tag: "लोक", title: t("feat_feed"), desc: t("feat_feed_desc"), href: "/app/feed" as const },
    { tag: "🎙️", title: t("feat_triage"), desc: t("feat_triage_desc"), href: "/app/triage" as const },
    { tag: "💊", title: t("feat_scanner"), desc: t("feat_scanner_desc"), href: "/app/scanner" as const },
    { tag: "👁️", title: t("feat_blink"), desc: t("feat_blink_desc"), href: "/app/blink" as const },
  ];

  return (
    <div className="min-h-screen bg-background paper-texture">
      <LanguageBar />
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Logo />
          <Link to="/app" className="rounded-full bg-ink px-5 py-2 text-sm font-semibold text-cream transition hover:bg-terracotta">
            {t("nav_open_demo")}
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-2 md:items-center md:py-20">
        <div>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-terracotta/30 bg-saffron/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-terracotta">
              <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
              {t("tagline_chip")}
            </span>
            <h1 className="mt-5 font-display text-5xl font-bold leading-[1.05] text-ink md:text-7xl">
              {t("hero_title_1")} <em className="not-italic text-terracotta">{t("hero_title_doctor")}</em>
              <br />
              {t("hero_title_2")} <span className="underline decoration-saffron decoration-[6px] underline-offset-4">{t("hero_title_pocket")}</span>.
            </h1>
            <p className="mt-6 max-w-lg text-lg text-muted-foreground">{t("hero_lede")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/app" className="rounded-full bg-terracotta px-7 py-3 font-semibold text-cream block-shadow-sm transition hover:-translate-y-0.5">
                {t("cta_try")}
              </Link>
              <a href="#features" className="rounded-full border-2 border-ink bg-cream px-7 py-3 font-semibold text-ink transition hover:bg-clay">
                {t("cta_see")}
              </a>
            </div>
            <dl className="mt-10 grid grid-cols-3 gap-4 text-sm">
              <Stat k="3" v={t("stat_languages")} />
              <Stat k="0" v={t("stat_cloud")} />
              <Stat k="2G" v={t("stat_network")} />
            </dl>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.1 }} className="relative">
          <div className="absolute -inset-4 rounded-3xl bg-saffron/40 blur-2xl" />
          <img src={hero} alt="A young woman in a saffron sari helping an elderly farmer use a smartphone outside a terracotta-walled village home" width={1536} height={1024} className="relative w-full rounded-3xl border-4 border-ink object-cover block-shadow" />
        </motion.div>
      </section>

      <section className="border-y-2 border-ink bg-ink py-16 text-cream">
        <div className="mx-auto max-w-5xl px-4">
          <p className="font-display text-xs uppercase tracking-[0.3em] text-saffron">{t("problem_eyebrow")}</p>
          <h2 className="mt-3 max-w-3xl font-display text-3xl font-bold md:text-5xl">{t("problem_title")}</h2>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-4 py-20">
        <div className="mb-12 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-display text-xs uppercase tracking-[0.3em] text-terracotta">{t("features_eyebrow")}</p>
            <h2 className="mt-3 font-display text-4xl font-bold text-ink md:text-5xl">{t("features_title")}</h2>
          </div>
          <Link to="/app" className="text-sm font-semibold text-terracotta hover:underline">{t("open_live_demo")}</Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {features.map((f, i) => (
            <motion.div key={f.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
              <Link to={f.href} className="group block h-full rounded-2xl border-2 border-ink bg-card p-7 transition hover:-translate-y-1 hover:block-shadow-sm">
                <span className="inline-grid h-12 w-12 place-items-center rounded-xl bg-saffron/40 font-display text-2xl">{f.tag}</span>
                <h3 className="mt-5 font-display text-2xl font-bold text-ink">{f.title}</h3>
                <p className="mt-2 text-muted-foreground">{f.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-terracotta">
                  {t("try_it")} <span className="transition group-hover:translate-x-1">→</span>
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-24 text-center">
        <h2 className="font-display text-4xl font-bold text-ink md:text-6xl">
          {t("cta_final_1")} <em className="not-italic text-terracotta">{t("cta_final_listens")}</em>,
          <br />
          {t("cta_final_2")}
        </h2>
        <Link to="/app" className="mt-10 inline-block rounded-full bg-ink px-10 py-4 font-semibold text-cream transition hover:bg-terracotta">
          {t("launch_demo")}
        </Link>
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">{t("footer")}</footer>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="font-display text-3xl font-bold text-ink">{k}</dt>
      <dd className="text-xs uppercase tracking-wider text-muted-foreground">{v}</dd>
    </div>
  );
}
