import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { chat } from "./ai-gateway.server";

const Input = z.object({
  symptoms: z.string().min(2).max(2000),
  language: z.enum(["english", "hindi", "telugu"]).default("english"),
});

const LANG_LABEL = {
  english: "English",
  hindi: "Hindi (Devanagari script)",
  telugu: "Telugu (Telugu script)",
};

export const runTriage = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }) => {
    const sys = `You are GramVaidya AI, a rural health triage assistant for India. The patient may describe symptoms in any language. Respond ONLY in ${LANG_LABEL[data.language]}. Be brief, calm, and practical. NEVER prescribe specific drugs by name. Always recommend visiting an ASHA worker or clinic for anything serious. Output strict JSON only.`;

    const user = `Patient symptoms: "${data.symptoms}"

Return JSON with this exact shape:
{
  "severity": "low" | "moderate" | "emergency",
  "summary": "one short sentence describing what may be happening",
  "what_to_do": ["3-4 short action steps, emergency-first if needed"],
  "how_to_do_it": ["2-3 practical steps using items found in a rural Indian home (e.g. ORS = 1L water + 6 tsp sugar + 1/2 tsp salt)"],
  "what_to_eat": ["2-3 simple foods using common rural ingredients (rice kanji, banana, curd, jeera water, etc.)"],
  "when_to_see_doctor": "one short sentence on red flags that require immediate clinic visit"
}`;

    const content = await chat(
      [
        { role: "system", content: sys },
        { role: "user", content: user },
      ],
      { json: true },
    );
    try {
      return JSON.parse(content);
    } catch {
      return { severity: "moderate", summary: content, what_to_do: [], how_to_do_it: [], what_to_eat: [], when_to_see_doctor: "" };
    }
  });
