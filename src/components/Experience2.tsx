import { motion } from "framer-motion";
import { Building2, GraduationCap, Calendar, MapPin } from "lucide-react";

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

const typeIcons = {
  work: Building2,
  education: GraduationCap,
};

function ExperienceCard({ exp, index }: { exp: Experience; index: number }) {
  const Icon = typeIcons[exp.type];
  const isEven = index % 2 === 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ delay: index * 0.08, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="relative"
      data-testid={`card-experience-${exp.id}`}
    >
      <div
        className={`flex flex-col md:flex-row gap-6 md:gap-12 items-start ${
          isEven ? "md:flex-row" : "md:flex-row-reverse"
        }`}
      >
        {/* Center timeline logo */}
        <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 z-10">
          <div className="w-12 h-12 rounded-xl overflow-hidden border border-black/10 bg-white flex items-center justify-center shadow-sm">
            {exp.imgSrc ? (
              <img
                src={exp.imgSrc}
                alt={exp.company}
                className="w-full h-full object-contain"
                loading="lazy"
              />
            ) : (
              <Icon className="w-5 h-5 text-black/50" />
            )}
          </div>
        </div>

        {/* Content */}
        <div
          className={`flex-1 md:w-[calc(50%-3.5rem)] ${
            isEven ? "md:text-right md:pr-16" : "md:text-left md:pl-16"
          }`}
        >
          <div className="p-6 rounded-2xl border border-black/10 bg-white hover:border-black/25 transition-colors duration-200">
            {/* Mobile logo */}
            {exp.imgSrc && (
              <div className="md:hidden w-10 h-10 rounded-lg overflow-hidden border border-black/10 bg-white mb-4">
                <img
                  src={exp.imgSrc}
                  alt={exp.company}
                  className="w-full h-full object-contain"
                  loading="lazy"
                />
              </div>
            )}

            <div className={`flex items-center gap-2 mb-2 ${isEven ? "md:justify-end" : ""}`}>
              <Icon className="w-3.5 h-3.5 text-black/45" strokeWidth={1.5} />
              <span className="font-mono text-xs text-black/45 capitalize">
                {exp.type}
              </span>
              {exp.current && (
                <span className="px-2 py-0.5 bg-[#E11D48] text-white text-[10px] font-mono rounded-md">
                  Current
                </span>
              )}
            </div>

            <h3 className="text-lg font-semibold text-[#0B0B0C] mb-1">{exp.title}</h3>

            <div
              className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-black/60 mb-3 ${
                isEven ? "md:justify-end" : ""
              }`}
            >
              <span className="font-medium">{exp.company}</span>
              <span className="text-black/30">·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {exp.location}
              </span>
            </div>

            <p className={`text-sm text-black/65 mb-4 leading-relaxed ${isEven ? "md:text-right" : ""}`}>
              {exp.description}
            </p>

            <div className={`flex flex-wrap gap-1.5 ${isEven ? "md:justify-end" : ""}`}>
              {exp.skills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 bg-black/[0.04] rounded-md text-[11px] font-mono text-black/60"
                >
                  {skill}
                </span>
              ))}
            </div>

            <div
              className={`mt-4 flex items-center gap-1.5 text-xs font-mono text-black/45 tabular-nums ${
                isEven ? "md:justify-end" : ""
              }`}
            >
              <Calendar className="w-3 h-3" />
              {exp.period}
            </div>
          </div>
        </div>

        {/* Spacer */}
        <div className="hidden md:block flex-1 md:w-[calc(50%-3.5rem)]" />
      </div>
    </motion.div>
  );
}

export function Experiences() {
  const workCount = experiences.filter((e) => e.type === "work").length;
  const eduCount = experiences.filter((e) => e.type === "education").length;

  return (
    <section id="experience" className="bg-white border-t border-black/5">
      <div className="max-w-7xl mx-auto px-6 md:px-20 py-20 md:py-28">
        <header className="text-center mb-16">
          <p className="font-mono text-xs text-black/45 mb-2">Background</p>
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-[#0B0B0C] mb-3">
            Experience
          </h2>
          <p className="text-sm text-black/50 font-mono tabular-nums">
            {workCount} industry role · {eduCount} degrees
          </p>
        </header>

        <div className="relative">
          <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-black/10" />
          <div className="space-y-8 md:space-y-6">
            {experiences.map((exp, index) => (
              <ExperienceCard key={exp.id} exp={exp} index={index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
