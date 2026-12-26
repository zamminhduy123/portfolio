import { motion } from "framer-motion";
import { MapPin, Mail, Compass, Brain, Code2, AppWindow } from "lucide-react";
import { EMAIL, LOCATION } from "@/const/my-info";

const skills = [
  { name: "AI/ML", icon: Brain, color: "bg-[#E11D48]" },
  { name: "Web development", icon: AppWindow, color: "bg-[#0B0B0C]" },
  { name: "Research + Engineering", icon: Code2, color: "bg-[#0B0B0C]" },
];

const infoItems = [
  { icon: MapPin, label: "Location", value: LOCATION },
  { icon: Compass, label: "Interests", value: "ML Research, Software Development" },
  { icon: Mail, label: "Email", value: EMAIL },
];

export function About() {
  return (
    <section id="about" className="bg-white border-t border-black/5">
      <div className="max-w-7xl mx-auto px-6 md:px-20 py-20 md:py-28">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-[#0B0B0C] mb-6">
            About
          </h2>

          <div className="space-y-5 max-w-3xl">
            <p className="text-xl md:text-2xl leading-relaxed text-black/80">
              With a background spanning industry software engineering and applied ML research, I build production-grade systems that use machine learning to solve practical problems.
            </p>

            <p className="text-base md:text-lg text-black/60 leading-relaxed">
              My work sits at the intersection of{" "}
              <span className="text-black font-medium">clean architecture</span>,{" "}
              <span className="text-black font-medium">model deployment</span>, and{" "}
              <span className="text-[#BE123C] font-medium">measurable impact</span>
              —turning research prototypes into reliable products.
            </p>
          </div>
        </motion.div>

        {/* Core focus tags */}
        <div className="flex flex-wrap gap-3 mb-12">
          {skills.map((skill) => (
            <div
              key={skill.name}
              className={`${skill.color} text-white px-4 py-2.5 rounded-xl flex items-center gap-2.5 font-medium text-sm`}
              data-testid={`skill-${skill.name.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <skill.icon className="w-4 h-4" />
              {skill.name}
            </div>
          ))}
        </div>

        <div className="h-px bg-black/10 mb-10" />

        {/* Info grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {infoItems.map((fact) => (
            <div
              key={fact.label}
              className="group"
              data-testid={`info-${fact.label.toLowerCase()}`}
            >
              <fact.icon className="w-4 h-4 text-black/45 mb-2.5" strokeWidth={1.5} />
              <p className="text-xs font-mono text-black/45 mb-1">{fact.label}</p>
              <p className="font-medium text-black">{fact.value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
