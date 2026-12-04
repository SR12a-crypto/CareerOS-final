import { describe, expect, it } from "vitest";
import {
  parseSavedReview,
  profileFingerprint,
} from "../client/src/lib/career-storage";
import type { CareerProfile, CareerReport } from "../shared/career";

const profile: CareerProfile = {
  name: "",
  stage: "Student",
  location: "India",
  goal: "Designer",
  answers: Array(10).fill("A reflection"),
};
const report: CareerReport = {
  goal: "Designer",
  headline: "Explore design",
  summary: "A direction worth testing.",
  interests: [{ label: "Making", reason: "You enjoy creating things." }],
  fit: {
    verdict: "Test it",
    reasons: ["Enjoyment"],
    tradeoffs: ["Practice"],
    experiment: "Make something small.",
  },
  roadmap: ["Year 1", "Years 2–3", "Years 4–6", "Years 7–10"].map(period => ({
    period,
    title: "Learn and reflect",
    description: "Review the direction.",
    skills: ["Observation"],
    actions: ["Try a project"],
  })),
  nextSteps: ["Ask a practitioner"],
  sources: [],
  evidenceNote: "A scenario, not a prediction.",
  createdAt: "2026-12-03T10:00:00.000Z",
};
describe("saved review recovery", () => {
  it("retains a complete review with its generating profile", () => {
    const fingerprint = profileFingerprint(profile);
    expect(parseSavedReview(JSON.stringify({ report, fingerprint }))).toEqual({
      report,
      fingerprint,
    });
  });
  it("rejects truncated or corrupt nested report data without throwing", () => {
    expect(parseSavedReview("{broken")).toBeNull();
    expect(parseSavedReview(JSON.stringify({ ...report, fit: {} }))).toBeNull();
    expect(
      parseSavedReview(
        JSON.stringify({ ...report, roadmap: [{ period: "Year 1" }] })
      )
    ).toBeNull();
    expect(
      parseSavedReview(JSON.stringify({ ...report, createdAt: "not-a-date" }))
    ).toBeNull();
  });
  it("recovers a valid legacy report as requiring a freshness check", () => {
    expect(parseSavedReview(JSON.stringify(report))?.fingerprint).toBe("");
  });
  it("detects a changed goal or reflection without treating a display-name edit as a new plan", () => {
    expect(profileFingerprint({ ...profile, goal: "Engineer" })).not.toBe(
      profileFingerprint(profile)
    );
    expect(
      profileFingerprint({
        ...profile,
        answers: [...profile.answers.slice(0, 9), "Changed"],
      })
    ).not.toBe(profileFingerprint(profile));
    expect(profileFingerprint({ ...profile, name: "A name" })).toBe(
      profileFingerprint(profile)
    );
  });
});
