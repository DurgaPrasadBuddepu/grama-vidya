import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { chat } from "./ai-gateway.server";

const Input = z.object({
  message: z.string().min(1).max(1000),
});

export const factCheckReply = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }) => {
    const sys = `You are a medical fact-checker for a rural Indian community health forum. Posts may be in English, Hindi, or Telugu. Detect dangerous medical misinformation (unsafe home remedies, ignoring serious symptoms, dangerous drug combinations, anti-vaccine claims, fake cures). Be strict but not paranoid — common safe folk remedies (warm water, ginger tea, rest) are fine.`;

    const user = `Message: "${data.message}"

Return JSON:
{
  "is_misinformation": boolean,
  "risk": "none" | "low" | "high",
  "reason": "short explanation if flagged, empty string otherwise",
  "correct_protocol": "if flagged, a 1-2 sentence correct guidance. Empty otherwise."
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
      return { is_misinformation: false, risk: "none", reason: "", correct_protocol: "" };
    }
  });
