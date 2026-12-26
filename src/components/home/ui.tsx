import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

/** Shared pieces, so every section speaks the same language as the hero. */

export const BUTTON =
  "inline-flex items-center gap-2 h-11 px-5 rounded-full text-sm font-medium transition-[background-color,transform] active:scale-[0.98] cursor-pointer";
export const DARK = `${BUTTON} bg-[#0B0B0C] text-white hover:bg-black/85`;
export const SOFT = `${BUTTON} bg-[#F2F2F4] text-[#0B0B0C] hover:bg-[#E8E8EB]`;
export const BLUE = `${BUTTON} bg-[#0A66FF] text-white hover:bg-[#0052D9]`;

const EASE = [0.22, 1, 0.36, 1] as const;

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.6, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function Section({ id, title, rest, aside, children }: { id: string; title: string; rest: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-16">
      <div className="max-w-7xl mx-auto px-6 md:px-20 py-20 md:py-28">
        <Reveal className="mb-10 md:mb-14 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <h2 data-stop className="text-4xl leading-[1.08] md:text-[3.5rem] md:leading-[1.05] font-semibold tracking-[-0.03em] text-[#0B0B0C] max-w-[20ch] text-balance">
            {title} <span className="text-black/45">{rest}</span>
          </h2>
          {aside}
        </Reveal>
        {children}
      </div>
    </section>
  );
}

export function LinkOut({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`relative z-10 inline-flex items-center gap-1 text-[15px] font-medium text-[#0A66FF] hover:underline underline-offset-4 ${className}`}
    >
      {children}
      <ArrowUpRight className="w-4 h-4" />
    </a>
  );
}
