import { Award, ExternalLink } from "lucide-react";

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
    <section id="skills" className="bg-white border-t border-black/5">
      <div className="max-w-7xl mx-auto px-6 md:px-20 py-20 md:py-28">
        <header className="mb-12">
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-[#0B0B0C] mb-3">
            Skills
          </h2>
          <p className="text-base text-black/55">The stack I use every day.</p>
        </header>

        {/* Core Stack */}
        <div className="mb-14">
          <p className="font-mono text-xs text-black/45 mb-4">Core stack</p>
          <div className="flex flex-wrap gap-2.5">
            {coreSkills.map((skill) => (
              <span
                key={skill.name}
                className={`px-4 py-2 rounded-xl font-medium text-sm ${
                  skill.level === "primary"
                    ? "bg-[#0B0B0C] text-white"
                    : "bg-black/[0.04] text-black/75 border border-black/10"
                }`}
                data-testid={`skill-${skill.name.toLowerCase()}`}
              >
                {skill.name}
              </span>
            ))}
          </div>
        </div>

        {/* Certificates */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-4 h-4 text-black/45" strokeWidth={1.5} />
            <p className="font-mono text-xs text-black/45">Certificates</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {certificates.map((cert) => (
              <a
                key={cert.name}
                href={cert.link}
                target="_blank"
                rel="noreferrer"
                className="group p-5 rounded-2xl border border-black/10 bg-white hover:border-black/25 hover:bg-black/[0.015] transition-[border-color,background-color] duration-200 flex items-start gap-4"
              >
                <div className="shrink-0 w-11 h-11 rounded-lg overflow-hidden bg-white border border-black/5 flex items-center justify-center p-1">
                  <img
                    src={cert.logo}
                    alt={cert.logoAlt}
                    className="w-full h-full object-contain"
                    loading="lazy"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-semibold text-[#0B0B0C] text-sm leading-snug">
                      {cert.name}
                    </h3>
                    <ExternalLink className="w-3.5 h-3.5 text-black/25 group-hover:text-black/65 shrink-0 transition-colors mt-0.5" />
                  </div>
                  <p className="text-xs text-black/60 font-medium mb-2">{cert.issuer}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-black/45 font-mono tabular-nums">
                    <span>Issued {cert.date}</span>
                    {cert.credentialId && <span>ID {cert.credentialId}</span>}
                  </div>
                  {cert.skills && cert.skills.length > 0 && (
                    <p className="text-xs text-black/50 mt-2">
                      {cert.skills.join(" · ")}
                    </p>
                  )}
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
