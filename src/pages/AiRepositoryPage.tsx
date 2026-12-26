import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { NAME } from "@/const/my-info";
import { AI_SKILLS } from "@/const/ai-skills";
import { SkillsSection } from "@/components/ai/SkillsSection";
import { SkillDemo } from "@/components/ai/SkillDemo";

// Sibling sections can be added here (and rendered below) as the page grows.
const AI_SECTIONS: { id: string; label: string; ready: boolean }[] = [
  { id: "skills", label: "Skills", ready: true },
  { id: "prompts", label: "Prompts", ready: false },
  { id: "mcp", label: "MCP servers", ready: false },
  { id: "agents", label: "Agents", ready: false },
];

const MINE = AI_SKILLS.filter((s) => s.source === "mine");
const USED = AI_SKILLS.filter((s) => s.source === "endorsed");
// The demo cycles through my own skills (falls back to the first few if none yet).
const DEMO_SKILLS = MINE.length > 0 ? MINE : AI_SKILLS.slice(0, 3);

const STATS = [
  { value: MINE.length, label: "built" },
  { value: USED.length, label: "in daily use" },
];

export default function AiRepositoryPage() {
  const reduce = useReducedMotion() ?? false;
  const [active, setActive] = useState(0);

  useEffect(() => {
    const previous = document.title;
    document.title = `AI Repository — ${NAME}`;
    return () => {
      document.title = previous;
    };
  }, []);


  const enter = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay: reduce ? 0 : delay },
  });

  return (
    <main className="min-h-screen bg-white dark:bg-[#0B0B0C]">
      <div className="mx-auto max-w-7xl px-6 pb-24 pt-14 md:px-20 md:pb-32 md:pt-20">
        <header className="mb-20 grid items-center gap-10 md:mb-28 md:grid-cols-[1.1fr_0.9fr] md:gap-14">
          <div>
            <motion.h1
              {...enter(0.08)}
              className="max-w-[15ch] text-balance text-[2.6rem] font-semibold leading-[1.05] tracking-[-0.03em] text-[#0B0B0C] md:text-6xl"
            >
              Skills I give <span className="text-black/45">my AI.</span>
            </motion.h1>

            <motion.p
              {...enter(0.16)}
              className="mt-5 max-w-xl text-lg leading-relaxed text-black/65 dark:text-white/60"
            >
              Agent Skills are reusable instruction packages that teach Claude
              and other coding agents how to do one task well. Below: the ones
              I built and the ones I use daily.
            </motion.p>

            <motion.dl
              {...enter(0.24)}
              className="mt-6 flex items-stretch"
              aria-label="Repository stats"
            >
              {STATS.map((s, i) => (
                <div
                  key={s.label}
                  className={`pr-6 ${
                    i > 0
                      ? "border-l border-black/10 pl-6 dark:border-[#222222]"
                      : ""
                  }`}
                >
                  <dd className="text-4xl font-semibold tabular-nums leading-none tracking-[-0.03em]">
                    {s.value}
                  </dd>
                  <dt className="mt-2 text-[15px] text-black/60 dark:text-white/40">
                    {s.label}
                  </dt>
                </div>
              ))}
            </motion.dl>

            <motion.nav
              {...enter(0.3)}
              aria-label="Repository sections"
              className="mt-5 flex flex-wrap items-center gap-1.5"
            >
              {AI_SECTIONS.map((s) =>
                s.ready ? (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className="rounded-full bg-[#F2F2F4] px-3.5 py-1.5 text-sm font-medium text-[#0B0B0C] transition-colors hover:bg-[#E8E8EB] dark:bg-white/10 dark:text-white/80"
                  >
                    {s.label}
                  </a>
                ) : (
                  <span
                    key={s.id}
                    aria-disabled="true"
                    className="px-3 py-1.5 text-sm text-black/45 dark:text-white/30"
                  >
                    {s.label}
                    <span className="ml-1.5">(soon)</span>
                  </span>
                )
              )}
            </motion.nav>
          </div>

          <motion.div {...enter(0.2)}>
            <SkillDemo
              skills={DEMO_SKILLS}
              active={active}
              onSelect={setActive}
              reduce={reduce}
            />
          </motion.div>
        </header>

        <SkillsSection />
      </div>
    </main>
  );
}
