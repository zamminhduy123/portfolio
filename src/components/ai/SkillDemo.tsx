import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import type { AiSkill } from "@/const/ai-skills";

type Demo = {
  /** Word that completes the hero headline: "Claude better at ___" */
  word: string;
  prompt: string;
  steps: string[];
  result: string;
};

// Hand-written examples keyed by skill id. Skills without an entry fall back
// to a generic demo, so adding a new skill never breaks the hero.
const DEMOS: Record<string, Demo> = {
  "clean-charts": {
    word: "charts.",
    prompt: "Plot these benchmark scores like a model launch post",
    steps: ["Reading SKILL.md", "Applying chart grammar", "Rendering chart.png"],
    result: "chart.png — ready",
  },
  "ask-council": {
    word: "second opinions.",
    prompt: "Get a second opinion on this architecture",
    steps: ["Reading SKILL.md", "Asking GLM, DeepSeek, Qwen", "Arguing a follow-up round"],
    result: "Verdict synthesized",
  },
  "learn-session": {
    word: "explaining code.",
    prompt: "Explain what we just built",
    steps: ["Reading SKILL.md", "Reading git diff", "Drawing the Mermaid diagram"],
    result: "learn/2026-11-auth.html",
  },
};

export function getDemo(skill: AiSkill): Demo {
  return (
    DEMOS[skill.id] ?? {
      word: `${skill.name}.`,
      prompt: `Use ${skill.name}`,
      steps: ["Reading SKILL.md", "Following the instructions"],
      result: "Done",
    }
  );
}

function DemoBody({
  skill,
  running,
  reduce,
  onDone,
}: {
  skill: AiSkill;
  running: boolean;
  reduce: boolean;
  onDone: () => void;
}) {
  const demo = getDemo(skill);
  const full = demo.prompt;
  const total = demo.steps.length + 2; // 1 = status, 2..n+1 = steps, n+2 = result
  const [chars, setChars] = useState(reduce ? full.length : 0);
  const [stage, setStage] = useState(reduce ? total : 0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (reduce || !running) return;
    let cancelled = false;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) =>
      timers.push(window.setTimeout(fn, ms));

    setChars(0);
    setStage(0);

    let c = 0;
    const advance = (s: number) => {
      if (cancelled) return;
      setStage(s);
      if (s < total) later(() => advance(s + 1), 600);
      else later(() => doneRef.current(), 1500);
    };
    const type = () => {
      if (cancelled) return;
      c += 1;
      setChars(c);
      if (c < full.length) later(type, 26);
      else later(() => advance(1), 400);
    };
    later(type, 500);

    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [running, reduce, full, total]);

  const fade = {
    initial: reduce ? false : { opacity: 0, y: 4 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.25 },
  } as const;

  return (
    <div className="h-60 space-y-3 overflow-hidden px-5 py-4 font-mono text-[13px] leading-relaxed">
      {/* Prompt: the untyped remainder stays in the flow (invisible) so wrapping never shifts. */}
      <p className="min-h-[2.8rem] break-words text-black/80 dark:text-white/80">
        <span className="mr-2 text-[#0A66FF]">›</span>
        {full.slice(0, chars)}
        {!reduce && stage === 0 && (
          <span aria-hidden className="relative inline-block w-0">
            <span className="absolute -top-0.5 left-0 h-4 w-[2px] animate-pulse bg-[#0A66FF]" />
          </span>
        )}
        <span className="opacity-0">{full.slice(chars)}</span>
      </p>

      {stage >= 1 && (
        <motion.p {...fade} className="flex items-center gap-2 text-black/60 dark:text-white/60">
          <motion.span
            aria-hidden
            className="h-1.5 w-1.5 rounded-full bg-[#0A66FF]"
            animate={reduce || stage >= total ? undefined : { opacity: [1, 0.3, 1], scale: [1, 1.4, 1] }}
            transition={{ duration: 1.2, repeat: Infinity }}
          />
          Loading skill
          <b className="text-black dark:text-white">{skill.name}</b>
        </motion.p>
      )}

      <div className="space-y-1 pl-3.5 text-xs text-black/45 dark:text-white/45">
        {demo.steps.map(
          (step, i) =>
            stage >= i + 2 && (
              <motion.p key={step} {...fade}>
                {step}
              </motion.p>
            )
        )}
      </div>

      {stage >= total && (
        <motion.p {...fade} className="font-semibold text-black dark:text-white">
          <span className="mr-2 text-[#0A66FF]">✓</span>
          {demo.result}
        </motion.p>
      )}
    </div>
  );
}

export function SkillDemo({
  skills,
  active,
  onSelect,
  reduce,
}: {
  skills: AiSkill[];
  active: number;
  onSelect: (index: number) => void;
  reduce: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const [hidden, setHidden] = useState(false);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  if (skills.length === 0) return null;
  const skill = skills[active] ?? skills[0];
  const running = inView && !hidden && !reduce;

  const select = (i: number) => {
    onSelect(i);
    setCycle((c) => c + 1);
  };

  return (
    <div ref={ref} className="relative">
      {/* One faint accent behind the card */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-y-10 inset-x-0 -z-10 md:-inset-10"
        style={{
          background:
            "radial-gradient(closest-side, rgba(10,102,255,0.09), transparent)",
        }}
      />

      <div
        className="overflow-hidden rounded-[1.75rem] bg-white ring-1 ring-black/[0.06] shadow-[0_24px_70px_-24px_rgba(20,28,50,0.3)] dark:border-[#222222] dark:bg-[#0B0B0C]"
        aria-label={`Demo: Claude using the ${skill.name} skill`}
      >
        <div className="flex items-center gap-1.5 border-b border-black/10 px-4 py-2.5 dark:border-[#222222]">
          <span className="h-2 w-2 rounded-full bg-black/10 dark:bg-white/15" />
          <span className="h-2 w-2 rounded-full bg-black/10 dark:bg-white/15" />
          <span className="h-2 w-2 rounded-full bg-black/10 dark:bg-white/15" />
          <span className="ml-3 font-mono text-[11px] text-black/40 dark:text-white/40">
            claude
          </span>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${skill.id}-${cycle}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25 }}
          >
            <DemoBody
              skill={skill}
              running={running}
              reduce={reduce}
              onDone={() => {
                onSelect((active + 1) % skills.length);
                setCycle((c) => c + 1);
              }}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Choose a skill demo">
        {skills.map((s, i) => {
          const on = i === active;
          return (
            <button
              key={s.id}
              onClick={() => select(i)}
              aria-pressed={on}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors cursor-pointer ${
                on
                  ? "bg-[#F2F2F4] text-black dark:bg-white/10 dark:text-white"
                  : "text-black/60 hover:text-black dark:text-white/40 dark:hover:text-white"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${on ? "bg-[#0A66FF]" : "bg-black/15 dark:bg-white/20"}`}
              />
              {s.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
