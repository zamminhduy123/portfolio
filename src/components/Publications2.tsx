import { motion } from "framer-motion";
import { FileText, Quote, Code, ArrowUpRight } from "lucide-react";
import { PUBLICATIONS, type Publication } from "@/const/publications";

const isDuyAuthor = (name: string) =>
  name.includes("M. Duy");

function PublicationCard({ pub, index }: { pub: Publication; index: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ delay: index * 0.06, duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      className="group relative"
      data-testid={`card-publication-${pub.id}`}
    >
      <div
        className={`relative p-6 md:p-7 rounded-2xl border transition-[transform,border-color] duration-200 hover:-translate-y-0.5 ${
          pub.first
            ? "border-[#0B0B0C] bg-[#0B0B0C] text-white"
            : "border-black/10 bg-white hover:border-black/30"
        }`}
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span
                  className={`font-mono text-[11px] px-2 py-0.5 rounded-md ${
                    pub.first ? "bg-white/15 text-white/90" : "bg-black/[0.04] text-black/65"
                  }`}
                >
                  {pub.venue}
                </span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    pub.first ? "text-white/55" : "text-black/45"
                  }`}
                >
                  {pub.year}
                </span>
                {pub.first && (
                  <span
                    className="font-mono text-[11px] text-[#FB7185]"
                    data-testid={`badge-first-${pub.id}`}
                  >
                    First author
                  </span>
                )}
              </div>

              <h3
                className={`font-semibold text-lg md:text-xl leading-snug mb-2 ${
                  pub.first ? "text-white" : "text-[#0B0B0C]"
                }`}
              >
                {pub.title}
              </h3>

              {pub.vibes && (
                <p
                  className={`text-xs font-mono ${
                    pub.first ? "text-white/45" : "text-black/45"
                  }`}
                >
                  {pub.vibes}
                </p>
              )}
            </div>

            {pub.links.pdf && pub.links.pdf !== "#" && (
              <a
                href={pub.links.pdf}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open ${pub.title}`}
                className={`hidden md:flex transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                  pub.first ? "text-white/45 hover:text-white" : "text-black/30 hover:text-black"
                }`}
              >
                <ArrowUpRight className="w-5 h-5" />
              </a>
            )}
          </div>

          <div className={`text-sm ${pub.first ? "text-white/70" : "text-black/60"}`}>
            {pub.authors.map((author, i) => (
              <span key={i}>
                <span className={isDuyAuthor(author) ? "font-semibold underline underline-offset-4" : ""}>
                  {author}
                </span>
                {i < pub.authors.length - 1 && ", "}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {pub.links.pdf && pub.links.pdf !== "#" && (
              <a
                href={pub.links.pdf}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors ${
                  pub.first
                    ? "bg-white text-[#0B0B0C] hover:bg-white/90"
                    : "bg-[#0B0B0C] text-white hover:bg-black/85"
                }`}
                data-testid={`link-pdf-${pub.id}`}
              >
                <FileText className="w-3.5 h-3.5" />
                Paper
              </a>
            )}
            {pub.links.bibtex && pub.links.bibtex !== "#" && (
              <a
                href={pub.links.bibtex}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors ${
                  pub.first
                    ? "border-white/25 text-white hover:bg-white/10"
                    : "border-black/15 text-black hover:bg-black/[0.03]"
                }`}
                data-testid={`link-bibtex-${pub.id}`}
              >
                <Quote className="w-3.5 h-3.5" />
                BibTeX
              </a>
            )}
            {pub.links.code && pub.links.code !== "#" && (
              <a
                href={pub.links.code}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors ${
                  pub.first
                    ? "border-white/25 text-white hover:bg-white/10"
                    : "border-black/15 text-black hover:bg-black/[0.03]"
                }`}
                data-testid={`link-code-${pub.id}`}
              >
                <Code className="w-3.5 h-3.5" />
                Code
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function Publications() {
  const firstCount = PUBLICATIONS.filter((p) => p.first).length;

  return (
    <section id="publications" className="bg-white border-t border-black/5">
      <div className="max-w-7xl mx-auto px-6 md:px-20 py-20 md:py-28">
        <header className="mb-12">
          <p className="font-mono text-xs text-black/45 mb-2">Research output</p>
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-[#0B0B0C] mb-3">
            Publications
          </h2>
          <p className="text-base text-black/60 max-w-xl leading-relaxed tabular-nums">
            {firstCount} first-author papers and {PUBLICATIONS.length - firstCount} co-authored contribution.
          </p>
        </header>

        <div className="space-y-5">
          {PUBLICATIONS.map((pub, index) => (
            <PublicationCard key={pub.id} pub={pub} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
