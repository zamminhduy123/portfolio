import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ExternalLink,
  MousePointerClick,
  Target,
  X,
  PanelsTopLeft,
} from "lucide-react";
import {
  LANDING_PAGE_SERVICES,
  type LandingPageService,
} from "@/const/services";

function ServiceCard({
  service,
  index,
  wide,
  onSelect,
}: {
  service: LandingPageService;
  index: number;
  /** Fills the row when it would otherwise sit alone. */
  wide: boolean;
  onSelect: (service: LandingPageService) => void;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: (index % 2) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative flex flex-col overflow-hidden rounded-[2rem] bg-[#F4F5F7] ${wide ? "md:col-span-2 md:grid md:grid-cols-2 md:gap-6" : ""}`}
    >
      <div className={`p-7 pb-6 md:p-9 md:pb-7 ${wide ? "md:self-center" : ""}`}>
        <h3 className="text-2xl font-semibold leading-[1.15] tracking-[-0.025em] text-[#0B0B0C]">
          {service.title} <span className="block text-black/50">{service.category}</span>
        </h3>
        <p className="mt-3 text-base leading-relaxed text-black/65 text-pretty">{service.summary}</p>
      </div>
      <div className={`mt-auto px-7 md:px-9 ${wide ? "md:pl-0 md:pt-9" : ""}`}>
        <img
          src={service.image}
          alt={service.alt}
          loading="lazy"
          className="aspect-[16/10] w-full rounded-t-2xl object-cover object-top shadow-[0_18px_50px_-12px_rgba(20,28,50,0.22)] transition-transform duration-500 ease-out group-hover:-translate-y-1.5"
        />
      </div>
      <button
        type="button"
        onClick={() => onSelect(service)}
        aria-label={`More about ${service.title}`}
        className="absolute inset-0 cursor-pointer rounded-[2rem] focus-visible:outline-[3px] focus-visible:-outline-offset-[3px] focus-visible:outline-[#0A66FF]"
      />
    </motion.article>
  );
}

function ServiceDetailModal({
  service,
  onClose,
}: {
  service: LandingPageService | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!service) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [service, onClose]);

  return (
    <AnimatePresence>
      {service && (
        <>
          <motion.div
            className="fixed inset-0 z-100 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="pointer-events-none fixed inset-0 z-101 flex items-center justify-center p-4 md:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="pointer-events-auto relative max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white"
              initial={{ opacity: 0, y: 32, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 32, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              onClick={(event) => event.stopPropagation()}
            >
              <button
                onClick={onClose}
                className="absolute right-4 top-4 z-10 rounded-full bg-white/90 p-2 text-black shadow-lg transition-colors hover:bg-white"
                aria-label="Close service details"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="grid max-h-[90vh] overflow-hidden md:grid-cols-[1.1fr_0.9fr]">
                <div
                  className={
                    service.fullImage
                      ? "max-h-72 overflow-y-auto bg-[#F4F5F7] md:max-h-[90vh]"
                      : "bg-[#F4F5F7]"
                  }
                >
                  <img
                    src={service.fullImage ?? service.image}
                    alt={service.alt}
                    className={
                      service.fullImage
                        ? "w-full"
                        : "h-72 w-full object-cover md:h-full"
                    }
                  />
                </div>

                <div className="max-h-[calc(90vh-18rem)] overflow-y-auto p-6 md:max-h-[90vh] md:p-8">
                  <span className="mb-3 block text-[15px] text-black/55">
                    {service.category}
                  </span>
                  <h2 className="mb-4 text-3xl font-semibold leading-tight tracking-[-0.025em] text-balance">
                    {service.title}
                  </h2>
                  <p className="mb-6 text-[15px] leading-relaxed text-black/70">
                    {service.details}
                  </p>

                  <div className="mb-6">
                    <h3 className="mb-3 text-base font-semibold text-[#0B0B0C]">
                      What this helps with
                    </h3>
                    <div className="space-y-2">
                      {service.outcomes.map((outcome) => (
                        <div
                          key={outcome}
                          className="flex items-start gap-2.5 text-[15px] leading-relaxed text-black/70"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0A66FF]" />
                          <span>{outcome}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mb-8">
                    <h3 className="mb-3 text-base font-semibold text-[#0B0B0C]">
                      Typical sections
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {service.features.map((feature) => (
                        <span
                          key={feature}
                          className="rounded-full bg-[#F2F2F4] px-3 py-1.5 text-[13px] text-black/75"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>

                  {service.link && (
                    <a
                      href={service.link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#0A66FF] px-5 text-sm font-medium text-white transition-colors hover:bg-[#0052D9]"
                    >
                      <ExternalLink className="h-4 w-4" />
                      View example
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default function LandingPageServicesPage() {
  const [selectedService, setSelectedService] =
    useState<LandingPageService | null>(null);

  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-7xl px-6 pb-24 pt-14 md:px-20 md:pb-32 md:pt-20">
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]"
        >
          <div>
            <h1 className="max-w-[14ch] text-balance text-[2.6rem] font-semibold leading-[1.05] tracking-[-0.03em] text-[#0B0B0C] md:text-6xl lg:text-[4.25rem]">
              Websites that make <span className="text-black/45">your business clear.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-black/65">
              I create landing pages for products, service businesses, technical demos, and personal brands. The goal is
              simple: help visitors understand what you offer, why it matters, and what to do next.
            </p>
            <a href="/#contact" className="mt-7 inline-flex h-11 items-center rounded-full bg-[#0B0B0C] px-5 text-sm font-medium text-white transition-colors hover:bg-black/85">
              Tell me about your project
            </a>
          </div>
          <img src="/service.png" alt="" className="w-full object-contain" />
        </motion.header>

        <div className="mt-20 grid gap-10 border-t border-black/10 pt-10 md:grid-cols-3">
          {[
            { icon: Target, title: "Clear positioning", copy: "Show who you help, what you do, and why your offer is worth attention." },
            { icon: PanelsTopLeft, title: "Structured story", copy: "Guide visitors from the first headline to proof, details, and a clear next step." },
            { icon: MousePointerClick, title: "Focused on action", copy: "Design the page around contact, signup, booking, or a demo." },
          ].map((item) => (
            <div key={item.title}>
              <item.icon className="mb-4 h-6 w-6 text-[#0A66FF]" strokeWidth={1.75} />
              <h2 className="text-xl font-semibold tracking-[-0.015em] text-[#0B0B0C]">{item.title}</h2>
              <p className="mt-1.5 text-base leading-relaxed text-black/65">{item.copy}</p>
            </div>
          ))}
        </div>

        <h2 className="mb-10 mt-24 max-w-[20ch] text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-[#0B0B0C] md:mb-12 md:mt-32 md:text-5xl">
          Recent work. <span className="text-black/45">Pages I designed and built.</span>
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {LANDING_PAGE_SERVICES.map((service, index) => (
            <ServiceCard key={service.id} service={service} index={index} wide={LANDING_PAGE_SERVICES.length % 2 === 1 && index === LANDING_PAGE_SERVICES.length - 1} onSelect={setSelectedService} />
          ))}
        </div>
      </section>

      <ServiceDetailModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
      />
    </main>
  );
}
