import { ArrowUpRight } from "lucide-react";
import { AI_SKILLS, type AiSkill, type AiSkillSource } from "@/const/ai-skills";

export type SkillGroup = {
  source: AiSkillSource;
  title: string;
  subtitle: string;
  empty: string;
  skills: AiSkill[];
};

const GROUP_DEFS: Omit<SkillGroup, "skills">[] = [
  {
    source: "mine",
    title: "My skills",
    subtitle: "Open-source skills I wrote",
    empty: "My skills are coming soon.",
  },
  {
    source: "endorsed",
    title: "Skills I use",
    subtitle: "Ranked by how often I use them",
    empty: "Nothing here yet.",
  },
];

/** Groups in display order. Rank = array order inside AI_SKILLS. */
export function getGroups(): SkillGroup[] {
  return GROUP_DEFS.map((g) => ({
    ...g,
    skills: AI_SKILLS.filter((s) => s.source === g.source),
  }));
}

export const pad = (n: number) => String(n).padStart(2, "0");

/** author (endorsed only) · category — optionally plus tags. */
export function metaParts(skill: AiSkill, withTags = false): string[] {
  return [
    skill.source === "endorsed" ? skill.author : undefined,
    skill.category,
    ...(withTags
      ? skill.tags.filter(
          (t) => t.toLowerCase() !== skill.category.toLowerCase()
        )
      : []),
  ].filter(Boolean) as string[];
}

/** Props for a subtle whileInView fade/slide, with a capped stagger. */
export function reveal(reduce: boolean, index: number) {
  return {
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 12 },
    whileInView: reduce ? { opacity: 1 } : { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-40px" },
    transition: {
      duration: reduce ? 0 : 0.4,
      delay: reduce ? 0 : Math.min(index, 6) * 0.05,
    },
  };
}

export function GroupHeading({
  group,
  stacked = false,
}: {
  group: SkillGroup;
  stacked?: boolean;
}) {
  return (
    <div
      className={
        stacked
          ? "flex flex-col gap-0.5"
          : "mb-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5"
      }
    >
      <h2 className="text-base font-semibold tracking-tight md:text-lg">
        {group.title}
        <span className="ml-2 font-mono text-xs font-normal text-black/35 dark:text-white/35">
          {group.skills.length}
        </span>
      </h2>
      <span className="text-xs text-black/40 dark:text-white/40">
        {group.subtitle}
      </span>
    </div>
  );
}

export function UsageLine({ usage, className = "" }: { usage: string; className?: string }) {
  return (
    <p
      className={`border-l-2 border-[#E11D48] pl-3 text-xs leading-relaxed text-black/60 dark:text-white/60 ${className}`}
    >
      <span className="mb-0.5 block font-mono text-[10px] uppercase tracking-wider text-black/40 dark:text-white/40">
        How I use it
      </span>
      {usage}
    </p>
  );
}

/** Stretched link: put inside a `relative` parent to make the whole row/tile clickable. */
export function StretchLink({
  skill,
  className = "",
  children,
}: {
  skill: AiSkill;
  className?: string;
  children: React.ReactNode;
}) {
  if (!skill.url) return <>{children}</>;
  return (
    <a
      href={skill.url}
      target="_blank"
      rel="noreferrer"
      className={`after:absolute after:inset-0 ${className}`}
    >
      {children}
    </a>
  );
}

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <ArrowUpRight
      aria-hidden
      className={`h-4 w-4 shrink-0 text-black/30 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#E11D48] dark:text-white/30 ${className}`}
    />
  );
}
