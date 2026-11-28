// Order = usage rank. Put the skill you use most at the top of its group.
// (Each group — source "mine" and source "endorsed" — is ranked separately,
// first entry = most used.)

export type AiSkillSource = "mine" | "endorsed";

export type AiSkill = {
  id: string;
  name: string;
  description: string;
  category: string;
  /** "mine" = I wrote it, "endorsed" = someone else's skill I use and recommend */
  source: AiSkillSource;
  author?: string;
  url?: string;
  tags: string[];
  /** One line: how I use it with Claude. Rendered only when present. */
  usage?: string;
};

const MATT_URL = "https://github.com/mattpocock/skills";
const ANTHROPIC_URL = "https://github.com/anthropics/skills";

export const AI_SKILLS: AiSkill[] = [
  // ---------------------------------------------------------------------------
  // Add your own skills here with source: "mine"
  //
  // {
  //   id: "my-skill",
  //   name: "my-skill",
  //   description: "What it does, in one sentence.",
  //   category: "Engineering",
  //   source: "mine",
  //   url: "https://github.com/you/my-skill",   // optional
  //   tags: ["claude", "workflow"],
  //   usage: "How I use it with Claude, one line.", // optional
  // },
  // ---------------------------------------------------------------------------

  // --- My skills --------------------------------------------------------
  {
    id: "clean-charts",
    name: "clean-charts",
    description:
      "Clean, publication-ready benchmark charts in the AI model-launch style: bars, pass@k, cost-vs-quality, Pareto scatter, radar and slide layouts.",
    category: "Visualization",
    source: "mine",
    url: "https://github.com/zamminhduy123/clean-charts",
    tags: ["matplotlib", "benchmarks", "python"],
  },
  {
    id: "ask-council",
    name: "ask-council",
    description:
      "Convene a council of outside models (GLM, DeepSeek, Qwen) for second opinions, argue follow-ups across rounds, and synthesize a verdict.",
    category: "Reasoning",
    source: "mine",
    url: "https://github.com/zamminhduy123/ask-council",
    tags: ["multi-model", "second opinion"],
  },
  {
    id: "learn-session",
    name: "learn-session",
    description:
      "Turn code changes into short, readable HTML learning posts with Mermaid diagrams, covering decisions, trade-offs and gotchas.",
    category: "Learning",
    source: "mine",
    url: "https://github.com/zamminhduy123/skills",
    tags: ["git diff", "mermaid", "docs"],
  },

  // --- Endorsed: Matt Pocock -------------------------------------------------
  {
    id: "grill-me",
    name: "grill-me",
    description:
      "Stress-test a plan or design through a relentless interview until the weak spots show.",
    category: "Planning",
    source: "endorsed",
    author: "Matt Pocock",
    url: MATT_URL,
    tags: ["planning", "design review"],
  },
  {
    id: "to-spec",
    name: "to-spec",
    description:
      "Turn the current conversation into a spec and publish it to the project issue tracker.",
    category: "Planning",
    source: "endorsed",
    author: "Matt Pocock",
    url: MATT_URL,
    tags: ["spec", "synthesis"],
  },
  {
    id: "to-tickets",
    name: "to-tickets",
    description:
      "Break a plan or spec into tracer-bullet tickets, each declaring what blocks it.",
    category: "Planning",
    source: "endorsed",
    author: "Matt Pocock",
    url: MATT_URL,
    tags: ["tickets", "planning"],
  },
  {
    id: "handoff",
    name: "handoff",
    description:
      "Compact the current conversation into a handoff document another agent can pick up.",
    category: "Planning",
    source: "endorsed",
    author: "Matt Pocock",
    url: MATT_URL,
    tags: ["context", "agents"],
  },
  {
    id: "tdd",
    name: "tdd",
    description:
      "Test-first development with a red-green-refactor loop, one behaviour at a time.",
    category: "Engineering",
    source: "endorsed",
    author: "Matt Pocock",
    url: MATT_URL,
    tags: ["testing", "tdd"],
  },
  {
    id: "diagnosing-bugs",
    name: "diagnosing-bugs",
    description:
      "A diagnosis loop for hard bugs and performance regressions.",
    category: "Engineering",
    source: "endorsed",
    author: "Matt Pocock",
    url: MATT_URL,
    tags: ["debugging", "performance"],
  },
  {
    id: "codebase-design",
    name: "codebase-design",
    description:
      "Shared vocabulary for designing deep modules, interfaces and seams.",
    category: "Architecture",
    source: "endorsed",
    author: "Matt Pocock",
    url: MATT_URL,
    tags: ["architecture", "modules"],
  },
  {
    id: "improve-codebase-architecture",
    name: "improve-codebase-architecture",
    description:
      "Scan a codebase for deepening opportunities and walk through the one you pick.",
    category: "Architecture",
    source: "endorsed",
    author: "Matt Pocock",
    url: MATT_URL,
    tags: ["refactoring", "architecture"],
  },
  {
    id: "domain-modeling",
    name: "domain-modeling",
    description:
      "Sharpen a project's domain model: shared terminology, CONTEXT.md and ADRs.",
    category: "Architecture",
    source: "endorsed",
    author: "Matt Pocock",
    url: MATT_URL,
    tags: ["domain", "ADR"],
  },

  // --- Endorsed: Anthropic ---------------------------------------------------
  {
    id: "skill-creator",
    name: "skill-creator",
    description:
      "Create, test and benchmark skills, and tune their descriptions so they trigger reliably.",
    category: "Meta",
    source: "endorsed",
    author: "Anthropic",
    url: ANTHROPIC_URL,
    tags: ["skills", "evals"],
  },
  {
    id: "document-skills",
    name: "Document skills (pdf/docx/xlsx/pptx)",
    description:
      "Read, create and edit PDF, Word, Excel and PowerPoint files directly from Claude.",
    category: "Documents",
    source: "endorsed",
    author: "Anthropic",
    url: ANTHROPIC_URL,
    tags: ["pdf", "docx", "xlsx", "pptx"],
  },
];
