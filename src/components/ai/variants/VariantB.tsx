import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { AiSkill } from "@/const/ai-skills";
import {
  GroupHeading,
  StretchLink,
  UsageLine,
  getGroups,
  reveal,
} from "./shared";

/** Variant B: "Featured + index" — my skills as tiles, used skills as a dense index. */
function Tile({ skill, index, reduce }: { skill: AiSkill; index: number; reduce: boolean }) {
  return (
    <motion.article
      {...reveal(reduce, index)}
      whileHover={reduce ? undefined : { y: -2 }}
      className="group relative flex flex-col rounded-[2rem] bg-[#F4F5F7] p-7 md:p-8"
      data-testid={`tile-skill-${skill.id}`}
    >
      <h3 className="break-words text-2xl font-semibold leading-tight tracking-[-0.025em] text-[#0B0B0C]">
        {skill.name}
        <span className="block text-black/50">{skill.category}</span>
      </h3>
      <p className="mt-3 text-base leading-relaxed text-black/65" title={skill.description}>
        {skill.description}
      </p>
      {skill.usage && <UsageLine usage={skill.usage} className="mt-3" />}
      {skill.url && (
        <div className="mt-auto pt-6">
          <StretchLink
            skill={skill}
            className="inline-flex items-center gap-1 text-[15px] font-medium text-[#0A66FF] underline-offset-4 group-hover:underline"
          >
            View on GitHub
            <ArrowUpRight aria-hidden className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </StretchLink>
        </div>
      )}
    </motion.article>
  );
}

function IndexItem({ skill, index, reduce }: { skill: AiSkill; index: number; reduce: boolean }) {
  return (
    <motion.li
      {...reveal(reduce, index)}
      className="group relative border-b border-black/10 py-4 dark:border-[#222222]"
      data-testid={`row-skill-${skill.id}`}
    >
      <div className="flex items-baseline gap-3">
        <h3 className="min-w-0 flex-1 break-words text-base font-semibold leading-snug text-[#0B0B0C]">
          <StretchLink skill={skill} className="transition-colors duration-200 group-hover:text-[#0A66FF]">
            {skill.name}
          </StretchLink>
        </h3>
        {skill.author && (
          <span className="shrink-0 text-sm text-black/55 dark:text-white/40">
            {skill.author}
          </span>
        )}
      </div>
      <p title={skill.description} className="mt-1 text-[15px] leading-relaxed text-black/60 dark:text-white/60">
        {skill.description}
      </p>
      {skill.usage && <UsageLine usage={skill.usage} className="ml-8 mt-2" />}
    </motion.li>
  );
}

export function VariantB() {
  const reduce = useReducedMotion() ?? false;
  const [mine, used] = getGroups();
  return (
    <div className="space-y-20">
      <div>
        <GroupHeading group={mine} />
        {mine.skills.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {mine.skills.map((s, i) => (
              <Tile key={s.id} skill={s} index={i} reduce={reduce} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-black/15 px-5 py-4 text-sm text-black/50 dark:border-white/15 dark:text-white/50">
            {mine.empty}
          </div>
        )}
      </div>

      <div>
        <GroupHeading group={used} />
        {used.skills.length > 0 ? (
          <ul className="grid grid-cols-1 gap-x-10 border-t border-black/10 md:grid-cols-2 dark:border-[#222222]">
            {used.skills.map((s, i) => (
              <IndexItem key={s.id} skill={s} index={i} reduce={reduce} />
            ))}
          </ul>
        ) : (
          <p className="text-sm text-black/50 dark:text-white/50">{used.empty}</p>
        )}
      </div>
    </div>
  );
}
