import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { chat } from "./ai-gateway.server";

const Input = z.object({
  ocrText: z.string().min(1).max(5000),
  language: z.enum(["english", "hindi", "telugu"]).default("english"),
});

const LANG = { english: "English", hindi: "Hindi (Devanagari)", telugu: "Telugu (Telugu script)" };

export const interpretPill = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }) => {
    const sys = `You read medicine packaging text and explain intake instructions to a low-literacy rural patient. Output ${LANG[data.language]} only, in very simple words. Output strict JSON.`;
    const user = `OCR text from medicine pack:
"""
${data.ocrText}
"""

Return JSON:
{
  "medicine_name": "best guess of the medicine name",
  "purpose": "one short sentence in simple words about what this is for",
  "dosage": "how many tablets and how many times per day",
  "timing": "before_meal" | "after_meal" | "with_meal" | "any_time",
  "liquid": "warm_water" | "cold_water" | "milk" | "any_water",
  "warnings": ["1-3 short critical warnings, e.g. do not take with alcohol, do not give to children under 12"],
  "speak_aloud": "one full friendly sentence the phone should speak out loud explaining everything in plain ${LANG[data.language]}"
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
      return { medicine_name: "Unknown", purpose: content, dosage: "", timing: "any_time", liquid: "any_water", warnings: [], speak_aloud: content };
    }
  });
