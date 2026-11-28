import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { AiSkill } from "@/const/ai-skills";
import {
  GroupHeading,
  StretchLink,
  UsageLine,
  getGroups,
  pad,
  reveal,
} from "./shared";

/** Variant B: "Featured + index" — my skills as tiles, used skills as a dense index. */
function Tile({ skill, index, reduce }: { skill: AiSkill; index: number; reduce: boolean }) {
  return (
    <motion.article
      {...reveal(reduce, index)}
      whileHover={reduce ? undefined : { y: -2 }}
      className="group relative flex flex-col rounded-2xl border border-black/10 bg-white p-5 transition-colors duration-200 hover:border-black/30 dark:border-[#222222] dark:bg-[#0B0B0C] dark:hover:border-white/30"
      data-testid={`tile-skill-${skill.id}`}
    >
      <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-black/40 dark:text-white/40">
        <span>{pad(index + 1)}</span>
        <span>{skill.category}</span>
      </div>
      <h3 className="break-words font-mono text-base font-bold leading-tight tracking-tight">
        {skill.name}
      </h3>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-black/60 dark:text-white/60" title={skill.description}>
        {skill.description}
      </p>
      {skill.usage && <UsageLine usage={skill.usage} className="mt-3" />}
      {skill.url && (
        <div className="mt-4 pt-1">
          <StretchLink
            skill={skill}
            className="inline-flex items-center gap-1 font-mono text-xs text-black/50 transition-colors duration-200 group-hover:text-[#E11D48] dark:text-white/50"
          >
            View on GitHub
            <ArrowUpRight aria-hidden className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </StretchLink>
        </div>
      )}
    </motion.article>
  );
}

function IndexItem({ skill, rank, index, reduce }: { skill: AiSkill; rank: number; index: number; reduce: boolean }) {
  return (
    <motion.li
      {...reveal(reduce, index)}
      className="group relative border-b border-black/10 py-2.5 dark:border-[#222222]"
      data-testid={`row-skill-${skill.id}`}
    >
      <div className="flex items-baseline gap-3">
        <span className="w-5 shrink-0 font-mono text-[10px] tabular-nums text-black/30 dark:text-white/30">
          {pad(rank)}
        </span>
        <h3 className="min-w-0 flex-1 break-words font-mono text-sm font-semibold leading-snug tracking-tight">
          <StretchLink skill={skill} className="transition-colors duration-200 group-hover:text-[#E11D48]">
            {skill.name}
          </StretchLink>
        </h3>
        {skill.author && (
          <span className="shrink-0 font-mono text-[11px] text-black/40 dark:text-white/40">
            {skill.author}
          </span>
        )}
      </div>
      <p title={skill.description} className="mt-0.5 truncate pl-8 text-sm text-black/60 dark:text-white/60">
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
    <div className="space-y-10">
      <div>
        <GroupHeading group={mine} />
        {mine.skills.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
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
              <IndexItem key={s.id} skill={s} rank={i + 1} index={i} reduce={reduce} />
            ))}
          </ul>
        ) : (
          <p className="text-sm text-black/50 dark:text-white/50">{used.empty}</p>
        )}
      </div>
    </div>
  );
}
