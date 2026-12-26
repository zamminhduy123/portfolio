import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PROJECTS, PROJECT_CATEGORIES, type Project, type ProjectCategory } from "@/const/projects";
import { ProjectDetailModal } from "@/components/ProjectDetailModal";
import { LinkOut, Section } from "./ui";

const EASE = [0.22, 1, 0.36, 1] as const;
const real = (link?: string) => (link && link !== "#" ? link : undefined);

function Links({ project }: { project: Project }) {
  const live = real(project.links.live) ?? real(project.links.caseStudy);
  const github = real(project.links.github);
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      {live && <LinkOut href={live}>Try it</LinkOut>}
      {github && <LinkOut href={github}>Code</LinkOut>}
    </div>
  );
}

function Tile({ project, wide, onOpen }: { project: Project; wide: boolean; onOpen: (p: Project) => void }) {
  const picture = project.media?.find((m) => m.type === "image");
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.5, ease: EASE }}
      className={`group relative rounded-[2rem] bg-[#F4F5F7] overflow-hidden flex flex-col ${wide ? "md:col-span-2 lg:flex-row lg:items-stretch" : ""}`}
      data-testid={`card-project-${project.id}`}
    >
      <div className={`p-7 md:p-10 flex flex-col items-start ${wide ? "lg:w-[42%] lg:shrink-0 lg:justify-center" : ""} `}>
        <h3 className="text-2xl md:text-[1.9rem] md:leading-[1.15] font-semibold tracking-[-0.025em] text-[#0B0B0C] text-balance">
          {project.name ?? project.title}
          {project.tagline && <span className="block text-black/50">{project.tagline}</span>}
        </h3>
        <p className="mt-3.5 text-base leading-relaxed text-black/65 text-pretty">{project.description}</p>
        <p className="mt-3 text-sm leading-relaxed text-black/55">{project.tech.slice(0, 5).join(", ")}</p>
        <div className="mt-5">
          <Links project={project} />
        </div>
      </div>
      {picture && (
        <div className={`px-7 md:px-10 mt-auto ${wide ? "lg:mt-0 lg:pl-0 lg:pr-0 lg:py-10 lg:grow lg:flex lg:items-center" : ""}`}>
          <img
            src={picture.src}
            alt={picture.alt || project.title}
            loading="lazy"
            className={`w-full ${wide ? "aspect-[1200/630]" : "aspect-[16/10]"} object-cover object-top rounded-t-2xl shadow-[0_18px_50px_-12px_rgba(20,28,50,0.22)] transition-transform duration-500 ease-out group-hover:-translate-y-1.5 ${
              wide ? "lg:rounded-l-2xl lg:rounded-r-none" : ""
            }`}
          />
        </div>
      )}
      {/* No screenshot: show the idea instead, an answer that names its source */}
      {!picture && project.tech.includes("RAG") && (
        <div aria-hidden className="mt-auto flex flex-col gap-2.5 px-7 md:px-10 pb-8 md:pb-10 text-[15px] leading-snug">
          <p className="self-end rounded-[1.25rem] rounded-br-md bg-[#0A66FF] px-4 py-2.5 text-white">Can I return this after 30 days?</p>
          <p className="self-start max-w-[85%] rounded-[1.25rem] rounded-bl-md bg-white px-4 py-2.5 text-[#0B0B0C]">
            Yes, within 45 days if you have the receipt.
            <span className="mt-1 block text-[13px] text-black/55">Source: return policy, page 2</span>
          </p>
        </div>
      )}
      <button type="button" onClick={() => onOpen(project)} aria-label={`More about ${project.name ?? project.title}`} className="absolute inset-0 rounded-[2rem] cursor-pointer focus-visible:outline-[3px] focus-visible:outline-[#0A66FF] focus-visible:-outline-offset-[3px]" />
    </motion.article>
  );
}

export function Projects() {
  const [category, setCategory] = useState<ProjectCategory>("all");
  const [open, setOpen] = useState<Project | null>(null);
  const shown = PROJECTS.filter((p) => category === "all" || p.category.includes(category));
  const main = shown.filter((p) => p.featured);
  const more = shown.filter((p) => !p.featured);

  return (
    <Section
      id="projects"
      title="Projects."
      rest="Things I’ve built and shipped."
      aside={
        <div className="flex gap-1 bg-[#F2F2F4] p-1 rounded-full" role="group" aria-label="Filter projects">
          {PROJECT_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={category === c.id}
              onClick={() => setCategory(c.id)}
              data-testid={`filter-${c.id}`}
              className={`relative h-9 px-4 rounded-full text-sm font-medium transition-colors cursor-pointer ${category === c.id ? "text-[#0B0B0C]" : "text-black/60 hover:text-black"}`}
            >
              {category === c.id && <motion.span layoutId="project-filter" className="absolute inset-0 rounded-full bg-white shadow-sm" transition={{ duration: 0.3, ease: EASE }} />}
              <span className="relative">{c.id === "swe" ? "Software" : c.id === "aiml" ? "AI" : c.label}</span>
            </button>
          ))}
        </div>
      }
    >
      <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AnimatePresence mode="popLayout">
          {main.map((project, i) => (
            <Tile key={project.id} project={project} wide={i === 0 && main.length % 2 === 1} onOpen={setOpen} />
          ))}
        </AnimatePresence>
      </motion.div>

      {more.length > 0 && (
        <div className="mt-14 md:mt-20">
          <h3 className="text-xl font-semibold tracking-[-0.015em] text-[#0B0B0C] mb-2">Earlier work</h3>
          <ul className="divide-y divide-black/10">
            {more.map((project) => (
              <li key={project.id} className="relative grid grid-cols-1 md:grid-cols-[14rem_1fr_auto] gap-x-10 gap-y-1.5 py-5">
                <button type="button" onClick={() => setOpen(project)} className="text-left text-base font-semibold text-[#0B0B0C] cursor-pointer after:absolute after:inset-0">
                  {project.name ?? project.title}
                </button>
                <p className="text-[15px] leading-relaxed text-black/60">{project.description}</p>
                <Links project={project} />
              </li>
            ))}
          </ul>
        </div>
      )}

      <ProjectDetailModal project={open} isOpen={open !== null} onClose={() => setOpen(null)} />
    </Section>
  );
}
