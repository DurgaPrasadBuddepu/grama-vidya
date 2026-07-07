import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { PageShell } from "@/components/shell";
import { runTriage } from "@/lib/triage.functions";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/app/triage")({
  head: () => ({ meta: [{ title: "Voice Triage — GramVaidya AI" }, { name: "description", content: "Speak symptoms and receive a multilingual voice-guided care plan." }] }),
  component: TriagePage,
});

type Result = {
  severity: "low" | "moderate" | "emergency";
  summary: string;
  what_to_do: string[];
  how_to_do_it: string[];
  what_to_eat: string[];
  when_to_see_doctor: string;
};

const LANG_CODE = { english: "en-IN", hindi: "hi-IN", telugu: "te-IN" } as const;

function TriagePage() {
  const triage = useServerFn(runTriage);
  const { lang, t } = useI18n();
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [err, setErr] = useState("");
  const [listening, setListening] = useState(false);
  const recogRef = useRef<unknown>(null);

  const startListening = () => {
    type SRCtor = new () => { lang: string; interimResults: boolean; onresult: (e: SpeechRecognitionEvent) => void; onend: () => void; onerror: () => void; start: () => void };
    const W = window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor };
    const SR = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!SR) { setErr("Voice input not supported in this browser. Please type instead."); return; }
    const r = new SR();
    r.lang = LANG_CODE[lang];
    r.interimResults = false;
    r.onresult = (e: SpeechRecognitionEvent) => setText(e.results[0][0].transcript);
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    r.start();
    recogRef.current = r;
    setListening(true);
  };

  const speak = (s: string) => {
    try {
      const u = new SpeechSynthesisUtterance(s);
      u.lang = LANG_CODE[lang];
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch { /* */ }
  };

  useEffect(() => () => { try { speechSynthesis.cancel(); } catch { /* */ } }, []);

  const submit = async () => {
    if (!text.trim()) return;
    setLoading(true); setErr(""); setResult(null);
    try {
      const r = await triage({ data: { symptoms: text, language: lang } });
      setResult(r as Result);
      speak((r as Result).summary);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong");
    } finally { setLoading(false); }
  };

  return (
    <PageShell title={t("triage_title")} subtitle={t("triage_subtitle")}>
      <div className="grid gap-8 md:grid-cols-[1fr,1.3fr]">
        <div className="rounded-3xl border-2 border-ink bg-card p-6">
          {/* Giant mic button */}
          <div className="flex flex-col items-center">
            <button
              onClick={startListening}
              disabled={listening}
              className={`relative grid h-44 w-44 place-items-center rounded-full border-4 border-ink text-cream transition active:scale-95 ${listening ? "bg-destructive animate-pulse" : "bg-terracotta hover:bg-terracotta/90"}`}
            >
              {listening && <span className="absolute inset-0 rounded-full border-4 border-destructive/60 animate-ping" />}
              <span className="text-7xl">🎙️</span>
            </button>
            <p className="mt-4 text-center font-display text-lg font-bold text-ink">
              {listening ? t("triage_listening") : t("triage_speak")}
            </p>
          </div>

          <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-widest text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            <span>or type</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <label className="block font-display text-sm font-semibold text-ink">{t("triage_symptoms")}</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t("triage_placeholder")}
            rows={4}
            className="mt-2 w-full rounded-xl border-2 border-ink bg-cream p-3 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta"
          />

          <button
            onClick={submit}
            disabled={loading || !text.trim()}
            className="mt-4 w-full rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream block-shadow-sm transition hover:-translate-y-0.5 disabled:opacity-50"
          >
            {loading ? t("triage_thinking") : t("triage_get_plan")}
          </button>
          {err && <p className="mt-3 text-sm text-destructive">{err}</p>}
        </div>

        <div>
          {!result && !loading && (
            <div className="grid h-full place-items-center rounded-3xl border-2 border-dashed border-ink/30 bg-cream/50 p-10 text-center text-muted-foreground">
              <div>
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-saffron/40 text-3xl">🪷</div>
                <p className="mt-4 max-w-xs text-sm">{t("triage_empty")}</p>
              </div>
            </div>
          )}
          {loading && (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <div key={i} className="h-36 animate-pulse rounded-2xl bg-clay" />)}
            </div>
          )}
          {result && (
            <div className="space-y-4">
              <div className={`rounded-2xl border-2 border-ink p-5 ${result.severity === "emergency" ? "bg-destructive text-cream" : result.severity === "moderate" ? "bg-saffron/40" : "bg-forest/15"}`}>
                <p className="font-display text-xs uppercase tracking-widest">{t("triage_severity")} · {result.severity}</p>
                <p className="mt-2 text-lg font-semibold">{result.summary}</p>
                <button onClick={() => speak(result.summary)} className="mt-3 inline-flex items-center gap-1 text-sm underline">{t("triage_hear")}</button>
              </div>

              {/* THE THREE COLOR-CODED CARDS */}
              <ColorCard accent="red" emoji="🚨" title={t("triage_what_to_do")} items={result.what_to_do} onSpeak={() => speak(result.what_to_do.join(". "))} speakLabel={t("triage_speak_block")} />
              <ColorCard accent="blue" emoji="🩹" title={t("triage_how_to_do")} items={result.how_to_do_it} onSpeak={() => speak(result.how_to_do_it.join(". "))} speakLabel={t("triage_speak_block")} />
              <ColorCard accent="green" emoji="🥣" title={t("triage_what_to_eat")} items={result.what_to_eat} onSpeak={() => speak(result.what_to_eat.join(". "))} speakLabel={t("triage_speak_block")} />

              {result.when_to_see_doctor && (
                <div className="rounded-2xl border-2 border-ink bg-ink p-5 text-cream">
                  <p className="font-display text-xs uppercase tracking-widest text-saffron">{t("triage_when_clinic")}</p>
                  <p className="mt-1">{result.when_to_see_doctor}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}

function ColorCard({ accent, emoji, title, items, onSpeak, speakLabel }: { accent: "red" | "blue" | "green"; emoji: string; title: string; items: string[]; onSpeak: () => void; speakLabel: string }) {
  if (!items?.length) return null;
  const styles = {
    red: { bar: "bg-[oklch(0.6_0.2_25)]", chip: "bg-[oklch(0.95_0.05_25)] text-[oklch(0.4_0.18_25)]", dot: "text-[oklch(0.55_0.2_25)]" },
    blue: { bar: "bg-[oklch(0.55_0.15_240)]", chip: "bg-[oklch(0.94_0.04_240)] text-[oklch(0.35_0.15_240)]", dot: "text-[oklch(0.5_0.15_240)]" },
    green: { bar: "bg-[oklch(0.55_0.13_150)]", chip: "bg-[oklch(0.94_0.05_150)] text-[oklch(0.35_0.13_150)]", dot: "text-[oklch(0.5_0.13_150)]" },
  }[accent];
  return (
    <div className="overflow-hidden rounded-2xl border-2 border-ink bg-card">
      <div className={`h-2 w-full ${styles.bar}`} />
      <div className="p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className={`grid h-10 w-10 place-items-center rounded-full text-xl ${styles.chip}`}>{emoji}</span>
            <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
          </div>
          <button onClick={onSpeak} className={`rounded-full border border-ink/20 px-3 py-1 text-xs font-semibold hover:bg-clay`}>
            🔊 {speakLabel}
          </button>
        </div>
        <ul className="mt-4 space-y-2 text-sm">
          {items.map((it, i) => (
            <li key={i} className="flex gap-2"><span className={styles.dot}>●</span><span>{it}</span></li>
          ))}
        </ul>
      </div>
    </div>
  );
}
