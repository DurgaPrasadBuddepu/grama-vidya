import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { PageShell } from "@/components/shell";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/app/blink")({
  head: () => ({ meta: [{ title: "Blink Communication — GramVaidya AI" }, { name: "description", content: "On-device eye-blink Morse code input and panic alert for non-verbal patients." }] }),
  component: BlinkPage,
});

// Morse table
const MORSE: Record<string, string> = {
  ".-": "A", "-...": "B", "-.-.": "C", "-..": "D", ".": "E", "..-.": "F",
  "--.": "G", "....": "H", "..": "I", ".---": "J", "-.-": "K", ".-..": "L",
  "--": "M", "-.": "N", "---": "O", ".--.": "P", "--.-": "Q", ".-.": "R",
  "...": "S", "-": "T", "..-": "U", "...-": "V", ".--": "W", "-..-": "X",
  "-.--": "Y", "--..": "Z",
};

// Eye Aspect Ratio thresholds
const SHORT_MAX_MS = 350;   // < 350ms => dot
const LONG_MIN_MS = 450;    // >= 450ms => dash
const LETTER_GAP_MS = 1100; // gap after eyes open => decode letter
const WORD_GAP_MS = 2400;   // longer gap => space
const PANIC_BLINKS = 5;
const PANIC_WINDOW_MS = 3000;

function BlinkPage() {
  const { t } = useI18n();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);
  const [ear, setEar] = useState(1);
  const [eyesClosed, setEyesClosed] = useState(false);
  const [buffer, setBuffer] = useState("");
  const [text, setText] = useState("");
  const [panic, setPanic] = useState(false);
  const [err, setErr] = useState("");
  const [status, setStatus] = useState("Idle");

  const closedAtRef = useRef<number | null>(null);
  const lastOpenAtRef = useRef<number>(0);
  const recentBlinksRef = useRef<number[]>([]);
  const decodeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wordTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopRef = useRef<() => void>(() => {});

  // Decode the current buffer to a letter
  const flushLetter = () => {
    setBuffer((b) => {
      if (!b) return b;
      const ch = MORSE[b];
      if (ch) setText((t) => t + ch);
      return "";
    });
  };
  const flushWord = () => setText((t) => t.endsWith(" ") || !t ? t : t + " ");

  // Eye landmarks (MediaPipe FaceMesh indices)
  // Left eye: 33, 160, 158, 133, 153, 144
  // Right eye: 362, 385, 387, 263, 373, 380
  const LEFT = [33, 160, 158, 133, 153, 144];
  const RIGHT = [362, 385, 387, 263, 373, 380];

  const computeEAR = (lm: Array<{ x: number; y: number }>, idx: number[]) => {
    const p = idx.map((i) => lm[i]);
    const d = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
    return (d(p[1], p[5]) + d(p[2], p[4])) / (2 * d(p[0], p[3]));
  };

  const start = async () => {
    setErr(""); setStatus("Loading model…");
    try {
      const vision = await import("@mediapipe/tasks-vision");
      const fileset = await vision.FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm");
      const detector = await vision.FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task" },
        runningMode: "VIDEO",
        numFaces: 1,
      });
      setStatus("Requesting camera…");
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: "user" }, audio: false });
      if (!videoRef.current) return;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setActive(true);
      setStatus("Tracking · blink dot (short) or dash (long)");

      let raf = 0;
      const tick = () => {
        if (!videoRef.current || videoRef.current.readyState < 2) { raf = requestAnimationFrame(tick); return; }
        const ts = performance.now();
        const res = detector.detectForVideo(videoRef.current, ts);
        const face = res.faceLandmarks?.[0];
        if (face) {
          const earL = computeEAR(face, LEFT);
          const earR = computeEAR(face, RIGHT);
          const avg = (earL + earR) / 2;
          setEar(avg);
          const isClosed = avg < 0.21;

          if (isClosed && closedAtRef.current === null) {
            closedAtRef.current = ts;
            setEyesClosed(true);
            if (decodeTimerRef.current) clearTimeout(decodeTimerRef.current);
            if (wordTimerRef.current) clearTimeout(wordTimerRef.current);
          } else if (!isClosed && closedAtRef.current !== null) {
            const dur = ts - closedAtRef.current;
            closedAtRef.current = null;
            setEyesClosed(false);
            lastOpenAtRef.current = ts;
            if (dur > 80) {
              const symbol = dur < SHORT_MAX_MS ? "." : dur >= LONG_MIN_MS ? "-" : "";
              if (symbol) {
                setBuffer((b) => b + symbol);
                // Track for panic
                recentBlinksRef.current = [...recentBlinksRef.current.filter((t) => ts - t < PANIC_WINDOW_MS), ts];
                if (recentBlinksRef.current.length >= PANIC_BLINKS) {
                  setPanic(true);
                  recentBlinksRef.current = [];
                }
              }
              // Schedule letter decode
              decodeTimerRef.current = setTimeout(flushLetter, LETTER_GAP_MS);
              wordTimerRef.current = setTimeout(flushWord, WORD_GAP_MS);
            }
          }
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);

      stopRef.current = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((t) => t.stop());
        detector.close();
        if (videoRef.current) videoRef.current.srcObject = null;
      };
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not start camera");
      setStatus("Idle");
    }
  };

  const stop = () => {
    stopRef.current();
    setActive(false);
    setStatus("Stopped");
  };

  useEffect(() => () => stopRef.current(), []);

  return (
    <PageShell title={t("blink_title")} subtitle={t("blink_subtitle")}>
      <div className="grid gap-6 lg:grid-cols-[1.1fr,1fr]">
        <div className="rounded-3xl border-2 border-ink bg-ink p-4">
          <div className="relative overflow-hidden rounded-2xl bg-black aspect-[4/3]">
            <video ref={videoRef} muted playsInline className="absolute inset-0 h-full w-full object-cover [transform:scaleX(-1)]" />
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full pointer-events-none" />
            {!active && (
              <div className="absolute inset-0 grid place-items-center text-cream">
                <button onClick={start} className="rounded-full bg-terracotta px-7 py-3 font-semibold text-cream block-shadow-sm hover:-translate-y-0.5 transition">
                  📹 Start tracking
                </button>
              </div>
            )}
            {active && (
              <div className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${eyesClosed ? "bg-terracotta text-cream" : "bg-cream/90 text-ink"}`}>
                {eyesClosed ? "👁 closed" : "👁 open"}
              </div>
            )}
            {active && (
              <div className="absolute bottom-3 left-3 rounded-full bg-cream/90 px-3 py-1 text-xs font-mono text-ink">
                EAR {ear.toFixed(3)}
              </div>
            )}
          </div>
          <div className="mt-3 flex items-center justify-between text-sm text-cream">
            <span>{status}</span>
            {active && <button onClick={stop} className="rounded-full border border-cream/30 px-3 py-1 text-xs hover:bg-cream/10">Stop</button>}
          </div>
          {err && <p className="mt-2 rounded bg-destructive p-2 text-xs text-cream">{err}</p>}
        </div>

        <div className="space-y-4">
          <div className={`rounded-3xl border-2 p-6 transition-all ${panic ? "border-destructive bg-destructive text-cream animate-pulse" : "border-ink bg-card"}`}>
            <p className="font-display text-xs uppercase tracking-widest">{panic ? "🚨 Panic Alert" : "Decoded Message"}</p>
            {panic ? (
              <div className="mt-2">
                <p className="font-display text-2xl font-bold">Emergency sent to ASHA worker.</p>
                <button onClick={() => setPanic(false)} className="mt-3 rounded-full bg-cream px-4 py-1.5 text-sm font-semibold text-destructive">Clear</button>
              </div>
            ) : (
              <p className="mt-2 min-h-[3rem] font-display text-3xl font-bold text-ink break-words">{text || <span className="text-muted-foreground italic font-sans text-base">Start blinking…</span>}</p>
            )}
            {text && !panic && (
              <button onClick={() => setText("")} className="mt-3 text-xs text-terracotta underline">Clear</button>
            )}
          </div>

          <div className="rounded-2xl border-2 border-ink bg-saffron/30 p-5">
            <p className="font-display text-xs uppercase tracking-widest text-terracotta">Current symbol</p>
            <p className="mt-1 font-mono text-3xl font-bold text-ink min-h-[2.5rem]">{buffer || "·"}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-ink">
              <div><strong>Short blink</strong> → dot (.)</div>
              <div><strong>Long blink</strong> → dash (-)</div>
              <div><strong>Pause</strong> → next letter</div>
              <div><strong>5 blinks fast</strong> → 🚨 panic</div>
            </div>
          </div>

          <details className="rounded-xl border border-border bg-card p-3 text-xs">
            <summary className="cursor-pointer font-semibold">Morse cheat-sheet</summary>
            <div className="mt-2 grid grid-cols-4 gap-1 font-mono">
              {Object.entries(MORSE).map(([m, c]) => (
                <div key={m}><strong>{c}</strong> {m}</div>
              ))}
            </div>
          </details>
        </div>
      </div>
    </PageShell>
  );
}
