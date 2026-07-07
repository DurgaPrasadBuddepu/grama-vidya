import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { useServerFn } from "@tanstack/react-start";
import { PageShell } from "@/components/shell";
import { interpretPill } from "@/lib/pill.functions";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/app/scanner")({
  head: () => ({ meta: [{ title: "Pill Pack Scanner — GramVaidya AI" }, { name: "description", content: "Scan medicine packaging and hear dosage instructions in your language." }] }),
  component: ScannerPage,
});

const LANG_CODE = { english: "en-IN", hindi: "hi-IN", telugu: "te-IN" } as const;

interface PillResult {
  medicine_name: string;
  purpose: string;
  dosage: string;
  timing: "before_meal" | "after_meal" | "with_meal" | "any_time";
  liquid: "warm_water" | "cold_water" | "milk" | "any_water";
  warnings: string[];
  speak_aloud: string;
}

function ScannerPage() {
  const interpret = useServerFn(interpretPill);
  const { lang, t } = useI18n();
  const [preview, setPreview] = useState<string | null>(null);
  const [ocrText, setOcrText] = useState("");
  const [ocrProgress, setOcrProgress] = useState(0);
  const [result, setResult] = useState<PillResult | null>(null);
  const [loading, setLoading] = useState<"" | "ocr" | "ai">("");
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const speak = (s: string) => {
    try {
      const u = new SpeechSynthesisUtterance(s);
      u.lang = LANG_CODE[lang];
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch { /* */ }
  };

  const handleFile = async (file: File) => {
    setErr(""); setResult(null); setOcrText(""); setOcrProgress(0);
    setPreview(URL.createObjectURL(file));
    setLoading("ocr");
    try {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng", 1, {
        logger: (m: { status: string; progress: number }) => {
          if (m.status === "recognizing text") setOcrProgress(Math.round(m.progress * 100));
        },
      });
      const { data } = await worker.recognize(file);
      await worker.terminate();
      const text = data.text.trim();
      setOcrText(text);
      if (!text) { setErr("Could not read any text. Try a clearer photo."); setLoading(""); return; }
      setLoading("ai");
      const r = await interpret({ data: { ocrText: text, language: lang } });
      setResult(r as PillResult);
      speak((r as PillResult).speak_aloud);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Scan failed");
    } finally { setLoading(""); }
  };

  return (
    <PageShell title={t("scanner_title")} subtitle={t("scanner_subtitle")}>
      <div className="grid gap-8 md:grid-cols-[1fr,1.2fr]">
        <div>
          <div className="rounded-3xl border-2 border-ink bg-card p-6">
            <button
              onClick={() => fileRef.current?.click()}
              className="relative grid w-full place-items-center gap-2 overflow-hidden rounded-2xl border-4 border-dashed border-ink/40 bg-ink p-10 text-center text-cream transition hover:border-terracotta"
            >
              {/* camera viewfinder placeholder */}
              <span className="absolute left-3 top-3 h-5 w-5 border-l-4 border-t-4 border-saffron" />
              <span className="absolute right-3 top-3 h-5 w-5 border-r-4 border-t-4 border-saffron" />
              <span className="absolute left-3 bottom-3 h-5 w-5 border-l-4 border-b-4 border-saffron" />
              <span className="absolute right-3 bottom-3 h-5 w-5 border-r-4 border-b-4 border-saffron" />
              <span className="text-5xl">📷</span>
              <span className="font-display text-lg font-bold">{t("scanner_tap")}</span>
              <span className="text-xs text-cream/60">{t("scanner_tap_hint")}</span>
            </button>
            <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />

            {preview && (
              <div className="mt-5">
                <img src={preview} alt="Medicine pack preview" className="w-full rounded-xl border-2 border-ink object-cover" />
              </div>
            )}

            {loading === "ocr" && (
              <div className="mt-4">
                <p className="text-sm text-muted-foreground">{t("scanner_reading")} {ocrProgress}%</p>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-clay">
                  <div className="h-full bg-terracotta transition-all" style={{ width: `${ocrProgress}%` }} />
                </div>
              </div>
            )}
            {loading === "ai" && <p className="mt-4 text-sm text-muted-foreground">{t("scanner_translating")}</p>}
            {err && <p className="mt-3 text-sm text-destructive">{err}</p>}

            {ocrText && (
              <details className="mt-4 text-xs text-muted-foreground">
                <summary className="cursor-pointer">Raw OCR text</summary>
                <pre className="mt-2 max-h-40 overflow-auto rounded bg-clay p-2 text-[10px] leading-tight">{ocrText}</pre>
              </details>
            )}
          </div>
        </div>

        <div>
          {!result && !loading && (
            <div className="grid h-full place-items-center rounded-3xl border-2 border-dashed border-ink/30 bg-cream/50 p-10 text-center text-muted-foreground">
              <div>
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-terracotta/30 text-3xl">💊</div>
                <p className="mt-4 max-w-xs text-sm">{t("scanner_empty")}</p>
              </div>
            </div>
          )}
          {result && (
            <div className="space-y-4">
              <div className="rounded-3xl border-2 border-ink bg-saffron/40 p-6">
                <p className="font-display text-xs uppercase tracking-widest text-terracotta">{t("scanner_medicine")}</p>
                <h2 className="mt-1 font-display text-3xl font-bold text-ink">{result.medicine_name}</h2>
                <p className="mt-2 text-sm">{result.purpose}</p>
                <button onClick={() => speak(result.speak_aloud)} className="mt-4 rounded-full border-2 border-ink bg-cream px-4 py-2 text-sm font-semibold hover:bg-clay">{t("scanner_hear_full")}</button>
              </div>

              {/* MEAL TIMING + LIQUID — Big visual badges */}
              <div className="grid gap-4 sm:grid-cols-2">
                <MealBadge timing={result.timing} t={t as (k: string) => string} />
                <LiquidBadge liquid={result.liquid} t={t as (k: string) => string} />
              </div>

              <div className="rounded-2xl border-2 border-ink bg-card p-4">
                <p className="font-display text-xs uppercase tracking-widest text-terracotta">{t("scanner_dosage")}</p>
                <p className="mt-1 font-display text-xl font-bold text-ink">{result.dosage || "—"}</p>
              </div>

              {result.warnings?.length > 0 && (
                <div className="rounded-2xl border-2 border-ink bg-destructive p-5 text-cream">
                  <p className="font-display text-xs uppercase tracking-widest">{t("scanner_warnings")}</p>
                  <ul className="mt-2 space-y-1 text-sm">
                    {result.warnings.map((w, i) => <li key={i}>• {w}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}

function MealBadge({ timing, t }: { timing: PillResult["timing"]; t: (k: string) => string }) {
  const map = {
    before_meal: { emoji: "🍽️", key: "timing_before_meal", bg: "bg-[oklch(0.55_0.15_240)]", sub: "🥄 → 💊" },
    after_meal: { emoji: "🍛", key: "timing_after_meal", bg: "bg-[oklch(0.5_0.13_150)]", sub: "💊 → 🥄" },
    with_meal: { emoji: "🥗", key: "timing_with_meal", bg: "bg-[oklch(0.6_0.15_60)]", sub: "💊 + 🥄" },
    any_time: { emoji: "🕐", key: "timing_any_time", bg: "bg-[oklch(0.45_0.05_240)]", sub: "—" },
  } as const;
  const m = map[timing] ?? map.any_time;
  return (
    <div className={`rounded-2xl border-2 border-ink p-5 text-cream ${m.bg}`}>
      <p className="font-display text-[10px] uppercase tracking-[0.2em] text-cream/80">When to take</p>
      <div className="mt-2 flex items-center gap-3">
        <span className="text-4xl">{m.emoji}</span>
        <div>
          <p className="font-display text-2xl font-bold leading-tight">{t(m.key)}</p>
          <p className="font-mono text-xs text-cream/80">{m.sub}</p>
        </div>
      </div>
    </div>
  );
}

function LiquidBadge({ liquid, t }: { liquid: PillResult["liquid"]; t: (k: string) => string }) {
  const map = {
    warm_water: { emoji: "♨️", key: "liquid_warm_water", bg: "bg-[oklch(0.6_0.18_35)]" },
    cold_water: { emoji: "🧊", key: "liquid_cold_water", bg: "bg-[oklch(0.6_0.15_220)]" },
    milk: { emoji: "🥛", key: "liquid_milk", bg: "bg-[oklch(0.92_0.03_80)] text-ink" },
    any_water: { emoji: "💧", key: "liquid_any_water", bg: "bg-[oklch(0.55_0.1_220)]" },
  } as const;
  const m = map[liquid] ?? map.any_water;
  const isLight = liquid === "milk";
  return (
    <div className={`rounded-2xl border-2 border-ink p-5 ${m.bg} ${isLight ? "" : "text-cream"}`}>
      <p className={`font-display text-[10px] uppercase tracking-[0.2em] ${isLight ? "text-ink/70" : "text-cream/80"}`}>Take it with</p>
      <div className="mt-2 flex items-center gap-3">
        <span className="text-4xl">{m.emoji}</span>
        <p className="font-display text-2xl font-bold leading-tight">{t(m.key)}</p>
      </div>
    </div>
  );
}
