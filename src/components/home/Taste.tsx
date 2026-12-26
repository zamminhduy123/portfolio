import { Reveal, Section } from "./ui";

/** Earlier versions of this home page, with what I actually said about each one. */
const REJECTED = [
  { name: "Gold gauntlet", said: "too ugly", grade: "F" },
  { name: "Glass stack", said: "look like 4 silicon for hot pot and plate", grade: "D", picture: "stack" },
  { name: "Dotted hand", said: "it look weird bro", grade: "D", picture: "hand" },
  { name: "Metal rings", said: "it’s nice but somehow it’s not really my taste", grade: "B", picture: "rings" },
  { name: "Night room", said: "i saw this idea a few times", grade: "B+", picture: "room" },
  { name: "Live messages", said: "what the hell", grade: "C", picture: "message" },
];

export function Taste() {
  return (
    <Section id="taste" title="Taste." rest="I grade the AI slop.">
      <Reveal className="-mt-4 md:-mt-6 mb-10 md:mb-14">
        <p className="max-w-[58ch] text-lg md:text-xl leading-relaxed text-black/65 text-pretty">
          I drive the AI agents, and I decide what’s good enough to ship. This home page took seven versions, and I turned down six. These are my real reviews, typos included.
        </p>
      </Reveal>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {REJECTED.map((v, i) => (
          <li key={v.name}>
            <Reveal delay={(i % 3) * 0.06} className="group h-full rounded-[2rem] bg-[#F4F5F7] p-3 flex flex-row sm:flex-col">
              <div className="w-[42%] sm:w-full shrink-0 self-center aspect-square sm:aspect-[4/3] rounded-[1.4rem] overflow-hidden bg-white flex items-center justify-center">
                {v.picture ? (
                  <img
                    src={`/versions/${v.picture}.webp`}
                    alt={`Rejected version of this home page: ${v.name.toLowerCase()}`}
                    loading="lazy"
                    className="w-full h-full object-cover transition-[filter,opacity] duration-500 [@media(hover:hover)]:grayscale-[0.85] [@media(hover:hover)]:opacity-80 group-hover:grayscale-0! group-hover:opacity-100!"
                  />
                ) : (
                  <p className="px-3 text-center text-base sm:text-lg font-medium text-black/55">Too ugly to show</p>
                )}
              </div>
              <div className="pl-4 pr-2 py-2 sm:px-4 sm:pt-5 sm:pb-4 flex flex-col-reverse sm:flex-row items-start justify-end sm:justify-between gap-2 sm:gap-5 grow">
                <div>
                  <h3 className="text-[15px] text-black/60">{v.name}</h3>
                  <p className="mt-1 text-base sm:text-lg leading-snug font-medium tracking-[-0.01em] text-[#0B0B0C] text-balance">“{v.said}”</p>
                </div>
                <p className="text-4xl font-semibold tracking-[-0.03em] text-[#0B0B0C]">
                  <span className="sr-only">Grade </span>
                  {v.grade}
                </p>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
      <Reveal className="mt-6">
        <div className="rounded-[2rem] bg-[#0A66FF] text-white p-3 grid grid-cols-1 lg:grid-cols-[5fr_7fr] lg:items-center">
          <div className="p-4 pb-8 md:p-7">
            <p className="text-[15px] text-white/85">The one you just scrolled through</p>
            <p className="mt-2 text-3xl md:text-[2.6rem] md:leading-[1.1] font-semibold tracking-[-0.03em] text-balance">“I love this version the most”</p>
            <p className="mt-6 inline-flex h-11 items-center rounded-full bg-white px-5 text-sm font-medium text-[#0A66FF]">Shipped</p>
          </div>
          <img src="/versions/journey.webp" alt="The version that shipped: a laptop on a line that leads through my story" loading="lazy" className="w-full rounded-[1.4rem] bg-white object-contain" />
        </div>
      </Reveal>
    </Section>
  );
}
