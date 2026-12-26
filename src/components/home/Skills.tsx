import { ArrowUpRight } from "lucide-react";
import { Reveal, Section } from "./ui";

const coreSkills = [
  { name: "Python", level: "primary" },
  { name: "TypeScript", level: "primary" },
  { name: "PyTorch", level: "primary" },
  { name: "React", level: "primary" },
  { name: "PostgreSQL", level: "secondary" },
  { name: "Docker", level: "secondary" },
  { name: "FastAPI", level: "secondary" },
  { name: "Node.js", level: "secondary" },
  { name: "TensorFlow", level: "secondary" },
];

const certificates = [
  {
    name: "Generative AI Engineering with LLMs",
    issuer: "IBM",
    date: "Apr 2026",
    credentialId: "V1H36QXQRWL1",
    link: "https://coursera.org/share/05d9e3a1fb2f5d98bd4e70ef99627b96",
    logo: "/company/ibm.webp",
    logoAlt: "IBM logo",
    skills: ["RAG", "LangChain", "Transformers"],
  },
  {
    name: "Natural Language Processing Specialization",
    issuer: "DeepLearning.AI",
    date: "July 2026",
    credentialId: "ZR1CYXSCDESB",
    link: "https://coursera.org/share/3f691a76d367aa35f7b21168c256fd35",
    logo: "/company/deeplearning-ai.webp",
    logoAlt: "DeepLearning.AI logo",
    skills: ["NLP", "BERT", "GPT", "Transformers"],
  },
  {
    name: "Computer Vision for Engineering and Science",
    issuer: "MathWorks",
    date: "Mar 2026",
    credentialId: "W8DXDYCYKQOE",
    link: "https://coursera.org/share/34eda6555fe9cae7b8b16a389688768b",
    logo: "/company/mathworks.webp",
    logoAlt: "MathWorks logo",
    skills: ["Object Detection"],
  },
  {
    name: "Python Essentials for MLOps",
    issuer: "Duke University",
    date: "Mar 2026",
    credentialId: "FJWWKCUUT08Z",
    link: "https://coursera.org/share/d502160a0e86531c9b809943361f46c5",
    logo: "/company/duke.webp",
    logoAlt: "Duke University logo",
  },
  {
    name: "Advanced Deep Learning Techniques for Computer Vision",
    issuer: "MathWorks",
    date: "Mar 2026",
    credentialId: "00H4OAU2V9VI",
    link: "https://coursera.org/share/c117e21c4b502528eb110dd950ccad2d",
    logo: "/company/mathworks.webp",
    logoAlt: "MathWorks logo",
    skills: ["Object Detection", "Anomaly Detection"],
  },
  {
    name: "Image Processing for Engineering and Science",
    issuer: "MathWorks",
    date: "Mar 2026",
    credentialId: "",
    link: "https://coursera.org/share/47e47d454e2c2360862a2a9643d610e8",
    logo: "/company/mathworks.webp",
    logoAlt: "MathWorks logo",
  },
];

export function Skills() {
  return (
    <Section id="skills" title="Skills." rest="The tools I use every day.">
      <Reveal>
        <ul className="flex flex-wrap gap-x-7 gap-y-1 md:gap-x-10 text-3xl md:text-5xl md:leading-[1.25] font-semibold tracking-[-0.03em]">
          {coreSkills.map((skill) => (
            <li key={skill.name} className={skill.level === "primary" ? "text-[#0A66FF]" : "text-[#0B0B0C]"} data-testid={`skill-${skill.name.toLowerCase()}`}>
              {skill.name}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[15px] text-black/60">The ones in blue are my strongest.</p>
      </Reveal>

      <Reveal className="mt-16 md:mt-20">
        <h3 className="text-xl font-semibold tracking-[-0.015em] text-[#0B0B0C] mb-2">Certificates</h3>
        <ul className="grid grid-cols-1 lg:grid-cols-2 gap-x-12">
          {certificates.map((cert) => (
            <li key={cert.name} className="border-t border-black/10">
              <a href={cert.link} target="_blank" rel="noreferrer" className="group flex items-center gap-4 py-4">
                <img src={cert.logo} alt="" loading="lazy" className="w-11 h-11 rounded-xl object-contain bg-white border border-black/5 p-1 shrink-0" />
                <span className="grow min-w-0">
                  <span className="block text-base font-medium leading-snug text-[#0B0B0C] group-hover:text-[#0A66FF] transition-colors">{cert.name}</span>
                  <span className="block mt-0.5 text-sm text-black/55 tabular-nums">
                    {cert.issuer}, {cert.date}
                  </span>
                </span>
                <ArrowUpRight className="w-4 h-4 shrink-0 text-black/35 group-hover:text-[#0A66FF] transition-colors" />
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
