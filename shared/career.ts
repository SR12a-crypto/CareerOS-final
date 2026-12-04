export type CareerProfile = {
  name: string;
  stage: string;
  location: string;
  goal: string;
  answers: string[];
};

export type CareerSource = {
  title: string;
  url: string;
  note: string;
};

export type CareerReport = {
  goal: string;
  headline: string;
  summary: string;
  interests: { label: string; reason: string }[];
  fit: {
    verdict: string;
    reasons: string[];
    tradeoffs: string[];
    experiment: string;
  };
  roadmap: {
    period: string;
    title: string;
    description: string;
    skills: string[];
    actions: string[];
  }[];
  nextSteps: string[];
  sources: CareerSource[];
  evidenceNote: string;
  createdAt: string;
};

export const QUESTIONS: {
  title: string;
  hint: string;
  suggestions: string[];
}[] = [
  {
    title: "What activities put you in a good flow?",
    hint: "Think of tasks where time disappears and you naturally want to keep going.",
    suggestions: [
      "Making or building something",
      "Explaining ideas",
      "Investigating a question",
    ],
  },
  {
    title: "What meaningful problem would you like to help solve?",
    hint: "Describe a person, community, system, or outcome you care about.",
    suggestions: [
      "Make services fairer",
      "Improve health or wellbeing",
      "Protect the environment",
    ],
  },
  {
    title: "What are your strengths, and what evidence do you have?",
    hint: "Use a concrete example from school, work, family, volunteering, or a personal project.",
    suggestions: [
      "I organize complex work",
      "I learn tools quickly",
      "I support people through uncertainty",
    ],
  },
  {
    title: "What kind of day and work style suits you?",
    hint: "Consider your preferred pace, collaboration, autonomy, setting, and balance of routine versus variety.",
    suggestions: [
      "Quiet focus with occasional collaboration",
      "Fast-moving team",
      "Hands-on and practical",
    ],
  },
  {
    title: "What are you curious to learn next?",
    hint: "Name subjects, skills, or questions you would explore even before anyone asked you to.",
    suggestions: [
      "Data and technology",
      "People and behavior",
      "Design and communication",
    ],
  },
  {
    title: "Which values matter most, and what trade-offs feel acceptable?",
    hint: "Rank what matters to you, such as purpose, stability, autonomy, income, status, flexibility, or community.",
    suggestions: [
      "Meaning over maximum pay",
      "Stability with some flexibility",
      "Autonomy and mastery",
    ],
  },
  {
    title: "What experience do you already have that connects to your goal?",
    hint: "Include jobs, coursework, care responsibilities, projects, communities, or lived experience.",
    suggestions: [
      "A class or certificate",
      "A work or volunteer project",
      "A personal challenge I navigated",
    ],
  },
  {
    title: "What constraints should shape a realistic plan?",
    hint: "Share time, money, location, family, health, access, visa, technology, or other practical constraints.",
    suggestions: [
      "I need a low-cost route",
      "I can study part-time",
      "I need to stay near home",
    ],
  },
  {
    title: "What are you afraid of or strongly dislike in work?",
    hint: "Naming deal-breakers is useful: environments, tasks, risks, or patterns you want to avoid.",
    suggestions: [
      "Unpredictable hours",
      "High-conflict environments",
      "Work with little visible impact",
    ],
  },
  {
    title:
      "What would ten-year success look like, and what experiment can you start now?",
    hint: "Describe a life or contribution you would be proud of, then name one small test for the next few weeks.",
    suggestions: [
      "Interview someone in the field",
      "Build a small portfolio project",
      "Try a short course or volunteer shift",
    ],
  },
];
