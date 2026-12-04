import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const { invokeLLM } = vi.hoisted(() => ({ invokeLLM: vi.fn() }));
vi.mock("./_core/llm", async importOriginal => ({
  ...(await importOriginal<typeof import("./_core/llm")>()),
  invokeLLM,
}));

import { appRouter } from "./routers";

const profile = {
  name: "Rina",
  stage: "Finishing secondary school",
  location: "London, UK",
  goal: "Explore a practical route into environmental data work",
  answers: [
    "I get absorbed in mapping and explaining patterns.",
    "I want to help cities make cleaner transport decisions.",
    "I organize group projects and recently coordinated a community survey.",
    "I like quiet focus with a collaborative check-in.",
    "I am curious about data visualization and ecology.",
    "Purpose and stability matter more than status; I can trade some pay for impact.",
    "I have used spreadsheets for a school project and volunteered at a local garden.",
    "I need a low-cost, part-time route and would prefer to stay near home.",
    "I dislike unpredictable night work and work where I cannot see any impact.",
    "In ten years I would like to lead useful climate projects; now I can interview a local analyst.",
  ],
};

const report = {
  goal: profile.goal,
  headline: "A grounded route from pattern-finding to environmental data work",
  summary:
    "Your answers point toward work combining analysis, communication, and visible public value.",
  interests: [
    {
      label: "Environmental data",
      reason: "You enjoy patterns and care about cleaner transport decisions.",
    },
  ],
  fit: {
    verdict: "Promising area to test, not a permanent label.",
    reasons: ["Your examples show organizing and explaining strengths."],
    tradeoffs: ["Entry routes may require steady technical practice."],
    experiment: "Interview a local analyst and recreate one public chart.",
  },
  roadmap: [
    {
      period: "Year 1",
      title: "Test the direction",
      description: "Build foundations and compare adjacent roles.",
      skills: ["Spreadsheets", "Evidence reading"],
      actions: ["Complete a small project", "Speak with two practitioners"],
    },
    {
      period: "Years 2–3",
      title: "Build proof",
      description: "Turn learning into a small portfolio.",
      skills: ["Data visualization", "Communication"],
      actions: ["Publish two case studies"],
    },
    {
      period: "Years 4–6",
      title: "Grow responsibility",
      description: "Seek supervised work with public or environmental value.",
      skills: ["Stakeholder work", "Project delivery"],
      actions: ["Own a scoped workstream"],
    },
    {
      period: "Years 7–10",
      title: "Shape impact",
      description:
        "Choose a specialization based on evidence from earlier experiments.",
      skills: ["Leadership", "Domain depth"],
      actions: ["Mentor others and evaluate impact"],
    },
  ],
  nextSteps: [
    "Schedule one informational interview.",
    "Choose a free data visualization tutorial.",
  ],
  sources: [
    {
      title: "Example official source",
      url: "https://example.gov/careers/data",
      note: "Official source returned by search.",
    },
  ],
  evidenceNote:
    "Current sources are directional evidence, not guarantees about an individual future.",
};

function context(ip: string): TrpcContext {
  return {
    user: null,
    req: { headers: {}, ip } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

beforeEach(() => {
  invokeLLM.mockReset();
  invokeLLM.mockResolvedValue({
    choices: [
      {
        index: 0,
        message: {
          role: "assistant",
          content: JSON.stringify(report),
          annotations: [
            {
              type: "url_citation",
              title: "Example official source",
              url: "https://example.gov/careers/data",
            },
          ],
        },
        finish_reason: "stop",
      },
    ],
  });
});

describe("career router", () => {
  it("validates ten answers and returns a four-period reviewed report", async () => {
    const result = await appRouter
      .createCaller(context("review-test" as string))
      .career.review({ profile });
    expect(result.createdAt).toEqual(expect.any(String));
    expect(
      result.roadmap.map((item: { period: string }) => item.period)
    ).toEqual(["Year 1", "Years 2–3", "Years 4–6", "Years 7–10"]);
    expect(result.sources).toHaveLength(1);
    expect(invokeLLM).toHaveBeenCalledWith(
      expect.objectContaining({
        model: "gpt-6.1-sol",
        max_completion_tokens: 3600,
        tools: [
          {
            type: "web_search",
            web_search_tool_conf: expect.objectContaining({ max_uses: 3 }),
          },
        ],
      })
    );
  });

  it("rejects blank answers before making an AI call", async () => {
    const invalid = {
      ...profile,
      answers: [...profile.answers.slice(0, 9), "   "],
    };
    await expect(
      appRouter
        .createCaller(context("validation-test"))
        .career.review({ profile: invalid })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(invokeLLM).not.toHaveBeenCalled();
  });

  it("accepts an optional name but withholds model-written links without provider citation metadata", async () => {
    invokeLLM.mockResolvedValueOnce({
      choices: [
        {
          index: 0,
          message: { role: "assistant", content: JSON.stringify(report) },
          finish_reason: "stop",
        },
      ],
    });
    const result = await appRouter
      .createCaller(context("optional-name-test"))
      .career.review({ profile: { ...profile, name: "" } });
    expect(result.sources).toHaveLength(0);
    expect(result.evidenceNote).toContain("No auditable search citations");
    expect(invokeLLM).toHaveBeenCalledWith(
      expect.objectContaining({
        messages: expect.arrayContaining([
          expect.objectContaining({
            role: "user",
            content: expect.stringContaining(
              "What activities put you in a good flow?"
            ),
          }),
        ]),
      })
    );
  });

  it("lets students ask the coach before completing discovery", async () => {
    invokeLLM.mockResolvedValueOnce({
      choices: [
        {
          index: 0,
          message: {
            role: "assistant",
            content: "Which part of software engineering makes you curious?",
          },
          finish_reason: "stop",
        },
      ],
    });
    const result = await appRouter
      .createCaller(context("partial-profile-test"))
      .career.chat({
        profile: {
          name: "",
          stage: "Undergraduate student",
          location: "",
          goal: "Software engineer",
          answers: Array(10).fill(""),
        },
        history: [{ role: "user", content: "What should I explore first?" }],
        webResearch: false,
      });
    expect(result.text).toContain("software engineering");
    expect(result.researchUsed).toBe(false);
    expect(invokeLLM).toHaveBeenCalledWith(
      expect.not.objectContaining({ tools: expect.anything() })
    );
  });

  it("uses chat research only when citations are actually returned", async () => {
    invokeLLM.mockResolvedValueOnce({
      choices: [
        {
          index: 0,
          message: {
            role: "assistant",
            content: "Try one small experiment first.",
          },
          finish_reason: "stop",
        },
      ],
    });
    const result = await appRouter
      .createCaller(context("chat-test"))
      .career.chat({
        profile: null,
        history: [{ role: "user", content: "What should I try?" }],
        webResearch: true,
      });
    expect(result).toEqual({
      text: "Try one small experiment first.",
      sources: [],
      researchUsed: false,
    });
    expect(invokeLLM).toHaveBeenCalledWith(
      expect.objectContaining({
        model: "gpt-6-luna",
        max_completion_tokens: 1100,
        tools: [
          {
            type: "web_search",
            web_search_tool_conf: expect.objectContaining({ max_uses: 2 }),
          },
        ],
      })
    );
  });
});
