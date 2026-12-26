import { Facebook, Github, GraduationCap, Linkedin, Mail } from "lucide-react";
import { EMAIL, RESUME_URL, SOCIAL_LINKS } from "@/const/my-info";
import { BLUE, Reveal, SOFT } from "./ui";

const socials = [
  { icon: Github, href: SOCIAL_LINKS.github, label: "GitHub" },
  { icon: Linkedin, href: SOCIAL_LINKS.linkedin, label: "LinkedIn" },
  { icon: GraduationCap, href: SOCIAL_LINKS.googleScholar, label: "Google Scholar" },
  { icon: Facebook, href: SOCIAL_LINKS.facebook, label: "Facebook" },
];

export function Contact() {
  return (
    <section id="contact" className="scroll-mt-0">
      <div className="max-w-7xl mx-auto px-6 md:px-20 pt-24 md:pt-56 pb-28 md:pb-40 text-center">
        <div data-end className="mx-auto w-px lg:h-24" />
        <Reveal>
          <h2 className="mx-auto text-4xl leading-[1.08] md:text-6xl md:leading-[1.04] font-semibold tracking-[-0.03em] text-[#0B0B0C] max-w-[18ch] text-balance">
            Let’s build something reliable. <span className="text-black/45">Together.</span>
          </h2>
          <p className="mt-5 mx-auto text-base md:text-lg leading-relaxed text-black/65 max-w-lg text-balance">
            I’m open to engineering roles, consulting, and applied machine learning projects.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a href={`mailto:${EMAIL}`} className={BLUE}>
              <Mail className="w-4 h-4" />
              Email me
            </a>
            <a href={RESUME_URL} target="_blank" rel="noreferrer" className={SOFT}>
              Download résumé
            </a>
          </div>
          <div className="mt-6 flex items-center justify-center gap-1">
            {socials.map((social) => (
              <a key={social.label} href={social.href} target="_blank" rel="noreferrer" aria-label={social.label} className="w-11 h-11 rounded-full flex items-center justify-center text-black/55 hover:text-black hover:bg-black/[0.04] transition-colors">
                <social.icon className="w-5 h-5" />
              </a>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
