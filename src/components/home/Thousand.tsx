import { useRef, type ReactNode } from "react";
import { ThousandWorld } from "@/components/thousand/ThousandWorld";

const PRODUCTS = [
  { name: "Topokkey", href: "https://topokkey.dmlx.app/", image: "/demo/topokkey.webp" },
  { name: "DichPDF", href: "https://dichpdf.dmlx.app/", image: "/demo/dichpdf.webp" },
  { name: "Bé Đậu", href: "https://daucv.com", image: "/demo/daucv.webp" },
  { name: "Phaya Thai Spa", href: "https://phaya-bliss-flow.vercel.app/", image: "/services/phaya.webp" },
];

/**
 * How I work, told while scrolling: anyone can make anything now, so what counts
 * is the person who understands all of it. One guy, five hats.
 * Same stage and text rhythm as the hero.
 */
export function Thousand() {
  const section = useRef<HTMLElement>(null);
  const texts = useRef<Array<HTMLElement | null>>([]);
  const cards = useRef<Array<HTMLElement | null>>([]);
  const stop = useRef<HTMLSpanElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  const scenes: Array<{ word: string; title: ReactNode; text: ReactNode }> = [
    {
      word: "The easy part",
      title: (
        <>
          AI can give me
          {/* A fixed break, so the lines stay put while the number counts up */}
          <br />
          <span className="whitespace-nowrap">
            <span ref={count} className="tabular-nums">
              1,000
            </span>{" "}
            versions.
          </span>
        </>
      ),
      text: "Making things used to be the hard part. Now the hard part is everything around it, and that takes a few different hats.",
    },
    {
      word: "Product",
      title: "I know what’s worth building.",
      text: "I shipped 15+ features on Zalo PC, a chat app with 8M+ users.",
    },
    {
      word: "Taste",
      title: "I know when it looks right.",
      text: (
        <>
          I designed Topokkey and <span lang="vi">Bé&nbsp;Đậu</span>, down to the small details.
        </>
      ),
    },
    {
      word: "Story",
      title: "I make people care.",
      text: (
        <>
          In Vietnamese, <span lang="vi">đậu</span> means “bean” and “to pass”. So my AI career coach is a little bean.
        </>
      ),
    },
    {
      word: "Engineering",
      title: "I make it work.",
      text: "Topokkey runs on an AI model we host ourselves, and it’s live on the App Store.",
    },
    {
      word: "Research",
      title: "I go deep for new ideas.",
      text: "Three research papers, two as first author. One teaches AI to spot attacks on a car’s network.",
    },
    {
      word: "All of them",
      title: (
        <>
          I won’t build the next GPT. <span className="text-black/45">I’ll build what you do with it.</span>
        </>
      ),
      text: "These are all live. Pick one and try it.",
    },
  ];

  return (
    <section ref={section} id="how-i-work" className="relative h-[620vh]" aria-label="How I work">
      <div data-rail className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden">
        <ThousandWorld sectionRef={section} textRefs={texts} cardRefs={cards} stopRef={stop} countRef={count} scenes={scenes.length + 1} />

        {/* The stops of the line down the page. They stand still while the story plays; PagePath fills them in. */}
        <div aria-hidden className="hidden lg:block absolute inset-y-0 left-[calc(max(0px,(100%-1280px)/2)+40px)] pointer-events-none">
          {Array.from({ length: scenes.length + 1 }, (_, i) => (
            <span
              key={i}
              data-rail-stop
              className="absolute -translate-x-1/2 -translate-y-1/2 w-[15px] h-[15px] rounded-full bg-white border-[3px] border-[#DADDE4] data-[passed=true]:border-[#0A66FF] transition-colors duration-300"
              style={{ top: `${24 + (i / scenes.length) * 52}%` }}
            />
          ))}
        </div>

        <div
          ref={(el) => {
            texts.current[0] = el;
          }}
          className="absolute inset-0 px-6 flex flex-col items-center justify-center text-center"
        >
          <h2 className="text-[2.6rem] leading-[1.06] sm:text-6xl lg:text-[5.25rem] lg:leading-[1.02] font-semibold tracking-[-0.035em] text-[#0B0B0C]">
            Anyone can make
            <br />
            anything now
            {/* The full stop is drawn on the canvas, because it is about to leave */}
            <span ref={stop} aria-hidden className="inline-block w-[0.17em] h-[0.17em] ml-[0.07em]" />
            <span className="sr-only">.</span> <span className="block text-black/45">So what’s left?</span>
          </h2>
        </div>

        {PRODUCTS.map((product, i) => (
          <a
            key={product.name}
            ref={(el) => {
              cards.current[i] = el;
            }}
            href={product.href}
            target="_blank"
            rel="noreferrer"
            style={{ opacity: 0, pointerEvents: "none" }}
            className="group absolute block rounded-xl lg:rounded-2xl focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-[#0A66FF]"
          >
            <img src={product.image} alt="" loading="lazy" className="w-full aspect-[16/10] object-cover object-top rounded-[inherit] shadow-[0_18px_50px_-12px_rgba(20,28,50,0.28)] transition-transform duration-300 group-hover:-translate-y-1" />
            <span className="block mt-2 lg:mt-3 text-center text-xs lg:text-[15px] font-medium text-[#0B0B0C] group-hover:text-[#0A66FF] transition-colors">{product.name}</span>
          </a>
        ))}

        {scenes.map((scene, i) => (
          <div
            key={scene.word}
            ref={(el) => {
              texts.current[i + 1] = el;
            }}
            style={{ opacity: 0, pointerEvents: "none" }}
            className="absolute inset-x-0 top-[56%] min-[900px]:top-0 min-[900px]:bottom-0 min-[900px]:right-auto min-[900px]:left-[max(0px,calc((100%-1280px)/2))] px-6 md:px-20 flex items-start min-[900px]:items-center"
          >
            <div className="min-[900px]:w-[25rem] xl:w-[28rem]">
              <p className="text-base font-semibold text-[#0A66FF] mb-2">{scene.word}</p>
              <h2 className="text-[1.75rem] leading-[1.12] lg:text-5xl lg:leading-[1.06] font-semibold tracking-[-0.03em] text-[#0B0B0C] text-balance">{scene.title}</h2>
              <p className="mt-3 lg:mt-5 text-base lg:text-lg leading-relaxed text-black/65">{scene.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
