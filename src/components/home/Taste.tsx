import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Section, Reveal } from "./ui";

const EASE = [0.22, 1, 0.36, 1] as const;

type Note = { text: string; /** Pin position on the picture, in percent. */ at: [number, number] };

const PRODUCTS: Array<{ id: string; name: string; noun: string; alt: string; notes: Note[] }> = [
  {
    id: "topokkey",
    name: "Topokkey",
    noun: "Korean",
    alt: "Topokkey’s page: a phone showing two corrected Korean mistakes, each with a reason and a tick box",
    notes: [
      { text: "It shows the mistake, the fix and the reason.", at: [70.7, 59.5] },
      { text: "You untick any fix you don’t agree with.", at: [70.7, 71.5] },
      { text: "You press Send. The app never does it for you.", at: [70.7, 83] },
    ],
  },
  {
    id: "dichpdf",
    name: "DichPDF",
    noun: "PDFs",
    alt: "DichPDF’s page: a plain dark page with a real contract open in the translator",
    notes: [
      { text: "The headline is the promise: your PDF, same layout.", at: [3.6, 22] },
      { text: "Three free translations a day, no card. Said up front.", at: [3.6, 50] },
      { text: "The demo is a real document, not a drawing of one.", at: [15, 77] },
    ],
  },
  {
    id: "phaya",
    name: "Phaya Thai Spa",
    noun: "spa day",
    alt: "Phaya Thai Spa’s page: elegant serif type, warm cream background and a photo of a hair treatment",
    notes: [
      { text: "Quiet type and warm colors, because a spa sells calm.", at: [40, 27] },
      { text: "Book now, or see the prices. Nothing else to think about.", at: [31.5, 69.5] },
      { text: "The photo is the treatment you’re paying for.", at: [53.5, 66] },
    ],
  },
];

const SLOP_NOTES: Note[] = [
  { text: "Purple gradient. Again.", at: [92, 20] },
  { text: "“Supercharge” how? It never says what the product does.", at: [11, 36] },
  { text: "Three emoji cards and nothing to learn from them.", at: [6, 80] },
];

/** The page AI gives everyone. Only the name and one noun change per product, which is the point. */
function SlopPage({ name, noun }: { name: string; noun: string }) {
  return (
    <div
      role="img"
      aria-label={`An example of a generic AI-made page for ${name}: “Supercharge your ${noun} with AI”`}
      className="absolute inset-0 flex flex-col text-white text-center"
      style={{ background: "radial-gradient(60% 70% at 80% 10%, #EC4899 0%, transparent 70%), radial-gradient(70% 80% at 10% 90%, #3B82F6 0%, transparent 70%), linear-gradient(135deg, #6D28D9, #7C3AED 45%, #A21CAF)" }}
    >
      <div className="flex items-center justify-between px-[4cqw] pt-[2.4cqw] text-[1.5cqw] font-semibold">
        <span>✨ {name} AI</span>
        <span className="rounded-full bg-white/20 px-[1.8cqw] py-[0.7cqw]">Sign Up Free</span>
      </div>
      <div className="grow flex flex-col items-center justify-center">
        <span className="rounded-full border border-white/30 bg-white/15 px-[1.6cqw] py-[0.6cqw] text-[1.35cqw]">🚀 Powered by next-gen AI</span>
        <p className="mt-[1.8cqw] text-[5.4cqw] leading-[1.08] font-extrabold tracking-[-0.02em]">
          Supercharge your
          <br />
          <span className="bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(90deg, #FDE68A, #F9A8D4, #A5F3FC)" }}>
            {noun} with AI
          </span>
        </p>
        <p className="mt-[1.6cqw] text-[1.7cqw] text-white/85">Unlock your full potential with our seamless, all-in-one platform.</p>
        <div className="mt-[2.2cqw] flex gap-[1.2cqw] text-[1.5cqw] font-semibold">
          <span className="rounded-full bg-white px-[2.4cqw] py-[1.1cqw] text-[#7C3AED]">Get Started Now 🎉</span>
          <span className="rounded-full border border-white/50 px-[2.4cqw] py-[1.1cqw]">Learn More →</span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-[1.6cqw] px-[6cqw] pb-[3.4cqw]">
        {[
          ["⚡", "Lightning Fast", "Blazing-fast results in seconds."],
          ["🎯", "Smart & Powerful", "Cutting-edge AI at your fingertips."],
          ["🔒", "Safe & Secure", "Built with security in mind."],
        ].map(([icon, title, text]) => (
          <div key={title} className="rounded-[1.6cqw] border border-white/25 bg-white/15 px-[1.6cqw] py-[1.6cqw]">
            <span className="text-[2.2cqw] leading-none">{icon}</span>
            <p className="mt-[0.7cqw] text-[1.5cqw] font-bold">{title}</p>
            <p className="mt-[0.3cqw] text-[1.2cqw] text-white/80">{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Pins({ notes, color, shown }: { notes: Note[]; color: string; shown: boolean }) {
  return (
    <>
      {notes.map((note, i) => (
        <span key={note.text} aria-hidden className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${note.at[0]}%`, top: `${note.at[1]}%` }}>
          <motion.span
            initial={false}
            animate={{ scale: shown ? 1 : 0, opacity: shown ? 1 : 0 }}
            transition={{ duration: 0.35, ease: EASE, delay: shown ? 0.45 + i * 0.18 : 0 }}
            className="flex h-5 w-5 md:h-8 md:w-8 items-center justify-center rounded-full border-2 border-white text-[11px] md:text-sm font-semibold text-white shadow-[0_4px_14px_rgba(0,0,0,0.25)]"
            style={{ backgroundColor: color }}
          >
            {i + 1}
          </motion.span>
        </span>
      ))}
    </>
  );
}

export function Taste() {
  const [index, setIndex] = useState(0);
  const [mine, setMine] = useState(false);
  const touched = useRef(false);
  const stage = useRef<HTMLDivElement>(null);
  const seen = useInView(stage, { once: true, amount: 0.6 });
  const still = useReducedMotion();
  const product = PRODUCTS[index];
  const notes = mine ? product.notes : SLOP_NOTES;
  const color = mine ? "#0A66FF" : "#E11D48";

  // The first time it comes into view, the slop gets graded and then turns into the real page
  useEffect(() => {
    if (!seen || still) return;
    const timer = window.setTimeout(() => !touched.current && setMine(true), 4200);
    return () => window.clearTimeout(timer);
  }, [seen, still]);

  const choose = (next: boolean) => {
    touched.current = true;
    setMine(next);
  };

  return (
    <Section
      id="taste"
      title="Taste."
      rest="I grade the AI slop."
      aside={
        <div className="flex flex-wrap gap-1 bg-[#F2F2F4] p-1 rounded-[1.4rem]" role="group" aria-label="Choose a product">
          {PRODUCTS.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={i === index}
              onClick={() => {
                touched.current = true;
                setIndex(i);
              }}
              className={`relative h-9 px-3.5 sm:px-4 rounded-full text-sm font-medium transition-colors cursor-pointer ${i === index ? "text-[#0B0B0C]" : "text-black/60 hover:text-black"}`}
            >
              {i === index && <motion.span layoutId="taste-product" className="absolute inset-0 rounded-full bg-white shadow-sm" transition={{ duration: 0.3, ease: EASE }} />}
              <span className="relative">{p.name}</span>
            </button>
          ))}
        </div>
      }
    >
      <Reveal className="-mt-4 md:-mt-6 mb-8 md:mb-12">
        <p className="max-w-[56ch] text-lg md:text-xl leading-relaxed text-black/65 text-pretty">
          AI gives everyone the same page. I drive the agents, say what’s wrong, and keep pushing until it fits the product.
        </p>
      </Reveal>
      <Reveal className="rounded-[2rem] bg-[#F4F5F7] p-3 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div ref={stage} className="relative aspect-[16/10] overflow-hidden rounded-[1.4rem] bg-white [container-type:inline-size]">
          <SlopPage name={product.name} noun={product.noun} />
          <Pins notes={SLOP_NOTES} color="#E11D48" shown={seen && !mine} />
          <motion.div
            initial={false}
            animate={{ clipPath: mine ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 0% 100%)" }}
            transition={{ duration: still ? 0 : 0.9, ease: EASE }}
            className="absolute inset-0 bg-white"
            aria-hidden={!mine}
          >
            {PRODUCTS.map((p, i) => (
              <img
                key={p.id}
                src={`/taste/${p.id}.webp`}
                alt={i === index ? p.alt : ""}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${i === index ? "opacity-100" : "opacity-0"}`}
              />
            ))}
            <Pins key={product.id} notes={product.notes} color="#0A66FF" shown={mine} />
          </motion.div>
        </div>

        <div className="flex flex-col px-4 pt-6 pb-4 lg:px-7 lg:pt-5">
          <div className="flex gap-1 self-start bg-black/[0.06] p-1 rounded-full" role="group" aria-label="Compare">
            {[false, true].map((value) => (
              <button
                key={String(value)}
                type="button"
                aria-pressed={mine === value}
                onClick={() => choose(value)}
                className={`relative h-9 px-4 rounded-full text-sm font-medium transition-colors cursor-pointer ${mine === value ? "text-white" : "text-black/60 hover:text-black"}`}
              >
                {mine === value && <motion.span layoutId="taste-mode" className="absolute inset-0 rounded-full" animate={{ backgroundColor: color }} transition={{ duration: 0.3, ease: EASE }} />}
                <span className="relative">{value ? "What I shipped" : "AI slop"}</span>
              </button>
            ))}
          </div>
          <motion.div key={`${mine}-${mine ? product.id : "slop"}`} initial={still ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE, delay: 0.12 }} className="mt-6 flex flex-col grow min-h-[18.5rem]">
            <p className="text-4xl font-semibold tracking-[-0.03em]" style={{ color }}>
              {mine ? "Shipped" : "F"}
              {!mine && <span className="sr-only"> grade</span>}
            </p>
            <ol className="mt-5 flex flex-col gap-4">
              {notes.map((note, i) => (
                <li key={note.text} className="flex gap-3 text-[15px] leading-snug text-[#0B0B0C]">
                  <span aria-hidden className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white" style={{ backgroundColor: color }}>
                    {i + 1}
                  </span>
                  {note.text}
                </li>
              ))}
            </ol>
            <p className="mt-auto pt-6 text-sm leading-relaxed text-black/60">
              {mine ? `This is the real ${product.name} page.` : "An example I set up. Switch the product and it barely changes. That’s how you spot slop."}
            </p>
          </motion.div>
        </div>
      </Reveal>
    </Section>
  );
}
