import { LOCATION } from "@/const/my-info";
import { Reveal, Section } from "./ui";

const FACTS = [
  { value: "8M+", label: "users on Zalo PC, where I was an engineer" },
  { value: "3", label: "research papers, two as first author" },
  { value: "12+", label: "projects shipped" },
  { value: "4+", label: "years building software" },
];

export function About() {
  return (
    <Section id="about" title="About me." rest="Half engineer, half researcher.">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-6">
        <Reveal>
          <figure className="h-full min-h-[340px] rounded-[2rem] overflow-hidden bg-[#F4F5F7]">
            <img src="/me.webp" alt="Duy at his graduation in Korea, holding his degree" loading="lazy" className="w-full h-full object-cover" />
          </figure>
        </Reveal>
        <Reveal delay={0.08} className="flex flex-col gap-6">
          <div className="rounded-[2rem] bg-[#F4F5F7] p-7 md:p-10">
            <p className="text-xl md:text-[1.7rem] md:leading-[1.35] font-medium tracking-[-0.015em] text-[#0B0B0C] text-pretty">
              I’ve worked in a product team and in a research lab. So I can read a new idea in a paper, test it properly, and turn it into something reliable that people use.
            </p>
            <p className="mt-5 text-[15px] text-black/60">Based in {LOCATION}</p>
          </div>
          <dl className="grid grid-cols-2 gap-6 grow">
            {FACTS.map((fact) => (
              <div key={fact.label} className="rounded-[2rem] bg-[#F4F5F7] p-6 md:p-8 flex flex-col-reverse justify-end">
                <dt className="mt-1.5 text-[15px] leading-snug text-black/60 text-balance">{fact.label}</dt>
                <dd className="text-4xl md:text-5xl font-semibold tracking-[-0.03em] text-[#0B0B0C] tabular-nums">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </Section>
  );
}
