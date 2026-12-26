import { useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, Facebook, Github, GraduationCap, Linkedin } from "lucide-react";
import { SOCIAL_LINKS } from "@/const/my-info";
import { JourneyWorld, type WorldApi } from "@/components/hero/JourneyWorld";

const PRIMARY = "inline-flex items-center gap-2 h-11 px-5 bg-[#0B0B0C] text-white rounded-full text-sm font-medium hover:bg-black/85 active:scale-[0.98] transition-[background-color,transform] cursor-pointer";
const SECONDARY = "inline-flex items-center gap-1.5 h-11 px-5 bg-[#F2F2F4] text-[#0B0B0C] rounded-full text-sm font-medium hover:bg-[#E8E8EB] transition-colors";

const socialItems = [
  { icon: Github, href: SOCIAL_LINKS.github, label: "GitHub" },
  { icon: Linkedin, href: SOCIAL_LINKS.linkedin, label: "LinkedIn" },
  { icon: GraduationCap, href: SOCIAL_LINKS.googleScholar, label: "Google Scholar" },
  { icon: Facebook, href: SOCIAL_LINKS.facebook, label: "Facebook" },
];

/** Words arrive one after another when the page opens. */
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
});

function Outside({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={SECONDARY}>
      {children}
      <ArrowUpRight className="w-4 h-4" />
    </a>
  );
}

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const texts = useRef<Array<HTMLElement | null>>([]);
  const world = useRef<WorldApi | null>(null);
  const [tally, setTally] = useState({ blocked: 0, sent: 0 });

  const stops: Array<{ when: string; title: string; text: string; actions: ReactNode }> = [
    {
      when: "2022",
      title: "It started at Zalo.",
      text: "I was a software engineer on Zalo PC, a Vietnamese chat app with 8M+ users. I shipped 15+ features and redesigned the code behind search.",
      actions: null,
    },
    {
      when: "2024",
      title: "Then I moved to Korea for research.",
      text: "During my master’s, I taught AI to spot hacker attacks on a car’s network. The work was published in Knowledge-Based Systems.",
      actions: (
        <>
          <button
            type="button"
            onClick={() => world.current?.attack()}
            className="inline-flex items-center h-11 px-5 rounded-full bg-[#E11D48] text-white text-sm font-medium hover:bg-[#BE123C] active:scale-[0.98] transition-[background-color,transform] cursor-pointer"
          >
            Attack this car
          </button>
          <Outside href="https://doi.org/10.1016/j.knosys.2025.114436">Read the paper</Outside>
          <p className="basis-full text-sm text-black/60 tabular-nums" title="A small neural network runs in your browser and checks every message. The car is simulated.">
            {tally.sent > 0 ? `The AI blocked ${tally.blocked} of ${tally.sent} attacks. ` : ""}
            It’s a small live demo with a simulated car.
          </p>
        </>
      ),
    },
    {
      when: "Now",
      title: "Now I build my own AI products.",
      text: "I run dmlx, a small AI studio, with another AI engineer. Our keyboard Topokkey finds your Korean mistakes and explains them before you press Send.",
      actions: (
        <>
          <Outside href="https://apps.apple.com/vn/app/topokkey/id6845968167">See it on the App Store</Outside>
          <Outside href="https://www.dmlx.app/">Meet dmlx</Outside>
        </>
      ),
    },
    {
      when: "Next",
      title: "And I’m still going.",
      text: "DichPDF turns a PDF into Vietnamese and keeps every page looking the same.",
      actions: (
        <>
          <Outside href="https://dichpdf.dmlx.app/">Try DichPDF</Outside>
          <a href="#projects" className={PRIMARY}>
            See all my projects
            <ArrowRight className="w-4 h-4" />
          </a>
        </>
      ),
    },
  ];

  /** Scrolls to a stop: 0 is the first screen, 4 the last object. */
  const travel = (stop: number) => {
    const el = section.current;
    if (!el) return;
    const stage = el.firstElementChild as HTMLElement;
    const distance = el.offsetHeight - stage.offsetHeight;
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - (window.innerHeight - stage.offsetHeight) + (distance * stop) / 4, behavior: "smooth" });
  };

  return (
    <section ref={section} id="journey" className="relative bg-white h-[460vh]" aria-label="My journey">
      <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden">
        <JourneyWorld sectionRef={section} textRefs={texts} apiRef={world} onTally={(blocked, sent) => setTally({ blocked, sent })} onOpen={travel} />

        {/* First screen: who is this? */}
        <div
          ref={(el) => {
            texts.current[0] = el;
          }}
          className="absolute inset-x-0 top-0 px-6 pt-[4svh] lg:pt-[6svh] flex flex-col items-center text-center"
        >
          <motion.div {...rise(0)} className="flex items-center gap-3 mb-5">
            <img src="/me.webp" alt="" className="w-11 h-11 rounded-full object-cover" />
            <span className="inline-flex items-center gap-2 text-sm text-black/65">
              <span className="w-2 h-2 rounded-full bg-[#1FA97A]" />
              Open to opportunities
            </span>
          </motion.div>
          <motion.h1 {...rise(0.08)} className="text-[2.35rem] leading-[1.06] sm:text-5xl lg:text-6xl lg:leading-[1.04] font-semibold tracking-[-0.03em] text-[#0B0B0C] text-balance">
            <span lang="ko">안녕</span>, I’m Duy. <span className="block text-black/45">A token maxer with taste.</span>
          </motion.h1>
          <motion.p {...rise(0.16)} className="mt-4 text-base lg:text-lg leading-relaxed text-black/65 max-w-xl text-balance">
            Software engineer and AI researcher. I’ve worked on a chat app with 8M+ users, published research on car security, and now I build my own AI products.
          </motion.p>
          <motion.div {...rise(0.24)} className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={() => travel(1)} className={PRIMARY}>
              See my journey
              <ArrowDown className="w-4 h-4" />
            </button>
            <a href="#projects" className={SECONDARY}>
              View projects
            </a>
            <div className="hidden sm:flex items-center gap-1">
              {socialItems.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-black/55 hover:text-black hover:bg-black/[0.04] transition-colors"
                >
                  <social.icon className="w-[18px] h-[18px]" />
                </a>
              ))}
            </div>
          </motion.div>
        </div>

        {/* The stops along the way */}
        {stops.map((stop, i) => (
          <div
            key={stop.when}
            ref={(el) => {
              texts.current[i + 1] = el;
            }}
            style={{ opacity: 0, pointerEvents: "none" }}
            className="absolute inset-x-0 top-[56%] min-[900px]:top-0 min-[900px]:bottom-0 max-w-7xl mx-auto px-6 md:px-20 flex items-start min-[900px]:items-center"
          >
            <div className="min-[900px]:max-w-[25rem] xl:max-w-[28rem]">
              <p className="text-base font-semibold text-[#0A66FF] mb-2">{stop.when}</p>
              <h2 className="text-[1.75rem] leading-[1.12] lg:text-5xl lg:leading-[1.06] font-semibold tracking-[-0.03em] text-[#0B0B0C] text-balance">{stop.title}</h2>
              <p className="mt-3 lg:mt-5 text-base lg:text-lg leading-relaxed text-black/65">{stop.text}</p>
              {stop.actions && <div className="mt-5 lg:mt-7 flex flex-wrap items-center gap-3">{stop.actions}</div>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
