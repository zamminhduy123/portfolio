import { Building2, GraduationCap } from "lucide-react";
import { Reveal, Section } from "./ui";

interface Experience {
  id: string;
  type: "work" | "education";
  title: string;
  company: string;
  location: string;
  period: string;
  current: boolean;
  description: string;
  skills: string[];
  imgSrc?: string;
}

const experiences: Experience[] = [
  {
    id: "1",
    type: "education",
    title: "Master of Engineering",
    company: "SoonChunHyang University",
    location: "Asan, South Korea",
    period: "Feb 2024 — Feb 2026",
    current: false,
    description:
      "Thesis on Graph Neural Networks and Transformer models for cybersecurity applications.",
    skills: ["Research", "Writing Papers", "Deep Learning"],
    imgSrc:
      "https://uploaded.kcampus.kr/315936716_5905453259517294_1356613674386102687_n_af5c99ddbb.jpg",
  },
  {
    id: "2",
    type: "work",
    title: "Software Engineer II",
    company: "Zalo @ VNG Corporation",
    location: "Ho Chi Minh City, Vietnam",
    period: "May 2022 — March 2024",
    current: false,
    description:
      "Delivered 15+ features for Zalo PC used by 8M+ users. Redesigned core architecture to improve performance and maintainability of search and user features.",
    skills: ["React", "ElectronJS", "TypeScript"],
    imgSrc: "/Icon_of_Zalo.webp",
  },
  {
    id: "3",
    type: "education",
    title: "B.S. in Computer Science",
    company: "University of Science, HCMUS",
    location: "Ho Chi Minh City, Vietnam",
    period: "2018 — 2022",
    current: false,
    description: "Computer Science major with a minor in Mathematics.",
    skills: ["Algorithms", "Data Structures", "Software Engineering"],
    imgSrc: "https://upload.wikimedia.org/wikipedia/commons/1/16/Logo-KHTN.jpg",
  },
];

export function Experiences() {
  return (
    <Section id="experience" title="Experience." rest="Where I learned to do this.">
      <ol className="divide-y divide-black/10 border-y border-black/10">
        {experiences.map((exp) => {
          const Icon = exp.type === "work" ? Building2 : GraduationCap;
          return (
            <li key={exp.id} data-testid={`card-experience-${exp.id}`}>
              <Reveal className="grid grid-cols-[3rem_1fr] md:grid-cols-[3rem_minmax(0,5fr)_minmax(0,7fr)] gap-x-5 md:gap-x-8 gap-y-4 py-8 md:py-10">
                <div className="w-12 h-12 rounded-2xl bg-[#F4F5F7] overflow-hidden flex items-center justify-center text-black/50">
                  {exp.imgSrc ? <img src={exp.imgSrc} alt="" loading="lazy" className="w-full h-full object-contain" /> : <Icon className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-xl md:text-2xl font-semibold tracking-[-0.02em] text-[#0B0B0C]">{exp.title}</h3>
                  <p className="mt-1 text-base text-black/65">{exp.company}</p>
                  <p className="mt-1 text-[15px] text-black/55 tabular-nums">
                    {exp.period.replace("—", "to")}
                    <span className="block">{exp.location}</span>
                  </p>
                </div>
                <div className="col-start-2 md:col-start-3">
                  <p className="text-base md:text-lg leading-relaxed text-black/75 text-pretty">{exp.description}</p>
                  <p className="mt-2.5 text-[15px] text-black/55">{exp.skills.join(", ")}</p>
                </div>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
