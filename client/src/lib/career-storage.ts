import { z } from "zod";
import type { CareerProfile, CareerReport } from "@shared/career";

const text = z.string();
const list = z.array(text);
const source = z.object({ title: text, url: text, note: text });
const milestone = z.object({
  period: text,
  title: text,
  description: text,
  skills: list,
  actions: list,
});
export const savedReportSchema = z.object({
  goal: text,
  headline: text,
  summary: text,
  interests: z.array(z.object({ label: text, reason: text })),
  fit: z.object({
    verdict: text,
    reasons: list,
    tradeoffs: list,
    experiment: text,
  }),
  roadmap: z.array(milestone).length(4),
  nextSteps: list,
  sources: z.array(source),
  evidenceNote: text,
  createdAt: text.refine(value => !Number.isNaN(Date.parse(value))),
});
export function profileFingerprint(profile: CareerProfile): string {
  return JSON.stringify({
    stage: profile.stage,
    location: profile.location,
    goal: profile.goal,
    answers: profile.answers,
  });
}
export type SavedReview = { report: CareerReport; fingerprint: string };
export function parseSavedReview(
  serialized: string | null
): SavedReview | null {
  if (!serialized) return null;
  try {
    const decoded = JSON.parse(serialized);
    const envelope = z
      .object({ report: savedReportSchema, fingerprint: text })
      .safeParse(decoded);
    if (envelope.success) return envelope.data;
    const legacy = savedReportSchema.safeParse(decoded);
    return legacy.success ? { report: legacy.data, fingerprint: "" } : null;
  } catch {
    return null;
  }
}
