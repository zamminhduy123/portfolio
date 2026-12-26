import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, Github, ArrowUpRight } from "lucide-react";

import {
  PROJECTS,
  PROJECT_CATEGORIES,
  type Project,
  type ProjectCategory,
} from "@/const/projects";
import { ProjectDetailModal } from "@/components/ProjectDetailModal";

const EASE = [0.22, 1, 0.36, 1] as const;

function ProjectCard({
  project,
  index,
  onSelect,
}: {
  project: Project;
  index: number;
  onSelect: (project: Project) => void;
}) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.32, delay: index * 0.04, ease: EASE }}
      onClick={() => onSelect(project)}
      className={`
        group relative h-full p-6 md:p-7 border rounded-2xl cursor-pointer
        transition-[transform,border-color,box-shadow] duration-200 flex flex-col hover:-translate-y-0.5
        ${
          project.featured
            ? "bg-[#0B0B0C] text-white border-[#0B0B0C] hover:shadow-lg hover:shadow-black/15"
            : "bg-white text-[#0B0B0C] border-black/10 hover:border-black/30 hover:shadow-md hover:shadow-black/5"
        }
      `}
      data-testid={`card-project-${project.id}`}
    >
      {/* Meta row */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <span
          className={`font-mono text-[11px] px-2 py-0.5 rounded-md border ${
            project.featured
              ? "border-white/15 bg-white/10 text-white/75"
              : "border-black/10 bg-black/[0.03] text-black/55"
          }`}
        >
          {project.featured ? "Featured" : "Project"}
        </span>
        <ArrowUpRight
          className={`w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
            project.featured ? "text-white/45 group-hover:text-white" : "text-black/30 group-hover:text-black"
          }`}
        />
      </div>

      {/* Optional real preview thumbnail on featured cards */}
      {project.featured && project.media && project.media[0]?.type === "image" && (
        <div className="mb-5 rounded-xl overflow-hidden border border-white/10 bg-white/5 aspect-[16/9]">
          <img
            src={project.media[0].src}
            alt={project.media[0].alt || project.title}
            className="w-full h-full object-cover object-top"
            loading="lazy"
          />
        </div>
      )}

      {/* Title */}
      <h3
        className={`text-lg md:text-xl font-semibold mb-2.5 leading-snug ${
          project.featured ? "text-white" : "text-[#0B0B0C]"
        }`}
      >
        {project.title}
      </h3>

      {/* Description */}
      <p
        className={`text-sm leading-relaxed mb-4 ${
          project.featured ? "text-white/70" : "text-black/60"
        }`}
      >
        {project.description}
      </p>

      {/* Tech stack */}
      <div className="flex flex-wrap gap-1.5 mb-5">
        {project.tech.map((tech) => (
          <span
            key={tech}
            className={`px-2.5 py-1 rounded-md text-[11px] font-mono ${
              project.featured
                ? "bg-white/10 text-white/80"
                : "bg-black/[0.04] text-black/60"
            }`}
          >
            {tech}
          </span>
        ))}
      </div>

      {/* Metrics */}
      {project.metrics.length > 0 && (
        <div className="mb-5 space-y-1">
          {project.metrics.map((metric, i) => (
            <p
              key={i}
              className={`font-mono text-xs font-medium ${
                project.featured ? "text-[#FDA4AF]" : "text-[#BE123C]"
              }`}
            >
              {metric}
            </p>
          ))}
        </div>
      )}

      {/* Links (stopPropagation so clicking a link doesn't open modal) */}
      <div className="mt-auto flex flex-wrap items-center gap-4 pt-4 border-t border-current/10">
        {project.links.live && project.links.live !== "#" && (
          <a
            href={project.links.live}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
              project.featured
                ? "text-white/85 hover:text-white"
                : "text-black/75 hover:text-black"
            }`}
            data-testid={`link-live-${project.id}`}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Live
          </a>
        )}
        {project.links.github && project.links.github !== "#" && (
          <a
            href={project.links.github}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
              project.featured
                ? "text-white/70 hover:text-white"
                : "text-black/60 hover:text-black"
            }`}
            data-testid={`link-github-${project.id}`}
          >
            <Github className="w-3.5 h-3.5" />
            GitHub
          </a>
        )}
        <span
          className={`ml-auto font-mono text-[11px] ${
            project.featured ? "text-white/40" : "text-black/40"
          }`}
        >
          Details
        </span>
      </div>
    </motion.article>
  );
}

export function Projects() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>("all");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const filteredProjects = PROJECTS.filter(
    (p) => activeCategory === "all" || p.category.includes(activeCategory)
  );

  const featuredProjects = filteredProjects.filter((p) => p.featured);
  const regularProjects = filteredProjects.filter((p) => !p.featured);

  return (
    <section className="bg-white border-t border-black/5" id="projects">
      <div className="max-w-7xl mx-auto px-6 md:px-20 py-20 md:py-28">
        <header className="mb-12">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-6">
            <div>
              <p className="font-mono text-xs text-black/45 mb-2">Selected work</p>
              <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-[#0B0B0C]">
                Projects
              </h2>
            </div>

            {/* Filter tabs */}
            <div className="flex gap-1.5 bg-black/[0.04] p-1 rounded-xl w-fit">
              {PROJECT_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`relative px-3.5 py-2 rounded-lg text-xs font-medium transition-colors duration-200 cursor-pointer ${
                    activeCategory === cat.id
                      ? "text-white"
                      : "text-black/60 hover:text-black"
                  }`}
                  data-testid={`filter-${cat.id}`}
                >
                  {activeCategory === cat.id && (
                    <motion.div
                      layoutId="activeFilter"
                      className="absolute inset-0 bg-[#0B0B0C] rounded-lg"
                      transition={{ duration: 0.22, ease: EASE }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <cat.icon className="w-3.5 h-3.5" />
                    {cat.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-base text-black/55 max-w-2xl">
            Systems that scale, tools people use, and applied ML research.{" "}
            <span className="font-mono text-xs text-black/40 tabular-nums">
              ({filteredProjects.length} projects)
            </span>
          </p>
        </header>

        {/* Projects Grid */}
        <motion.div layout className="space-y-6">
          {featuredProjects.length > 0 && (
            <motion.div
              layout
              className={`grid grid-cols-1 gap-6 ${
                featuredProjects.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"
              }`}
            >
              <AnimatePresence mode="popLayout">
                {featuredProjects.map((project, i) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    index={i}
                    onSelect={setSelectedProject}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {regularProjects.length > 0 && (
            <motion.div layout className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {regularProjects.map((project, i) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    index={featuredProjects.length + i}
                    onSelect={setSelectedProject}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </motion.div>

        {/* Stats bar */}
        <div className="mt-14 p-6 md:p-8 bg-[#0B0B0C] rounded-2xl grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: "12+", label: "Projects shipped" },
            { value: "1,000+", label: "Git commits" },
            { value: "4+", label: "Years building" },
            { value: "3", label: "Research papers" },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-2xl md:text-3xl font-semibold text-white tabular-nums">
                {stat.value}
              </div>
              <div className="text-xs font-mono text-white/50 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      <ProjectDetailModal
        project={selectedProject}
        isOpen={selectedProject !== null}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
