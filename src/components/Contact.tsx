import { Mail, Github, Linkedin, BookOpen } from 'lucide-react';

import { EMAIL, SOCIAL_LINKS } from "@/const/my-info";

export function Contact() {
  return (
    <section id="contact" className="border-t border-[#E6E6E6] dark:border-[#222222]">
      <div className="max-w-7xl mx-auto px-6 md:px-20 py-20 md:py-32">
        <div className="max-w-2xl mx-auto text-center space-y-10">
          {/* Heading */}
          <div className="space-y-3">
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">Let's build something reliable</h2>
            <p className="text-base md:text-lg text-[#666666] dark:text-[#999999]">
              Open to engineering roles, consulting, and collaboration on applied ML projects.
            </p>
          </div>

          {/* Highlight Block */}
          <div className="bg-[#E11D48]/5 dark:bg-[#E11D48]/15 border border-[#E11D48]/25 rounded-xl p-6">
            <p className="text-base md:text-lg font-medium text-[#BE123C] dark:text-[#FB7185]">
              Have an idea you want shipped? Reach out to build it together.
            </p>
          </div>

          {/* Social Links */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <a
              href={`mailto:${EMAIL}`}
              className="p-3 border border-[#E6E6E6] dark:border-[#222222] hover:border-[#E11D48] dark:hover:border-[#E11D48] rounded-xl transition-colors"
              aria-label="Email"
            >
              <Mail size={20} />
            </a>
            <a
              href={SOCIAL_LINKS.github}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 border border-[#E6E6E6] dark:border-[#222222] hover:border-[#E11D48] dark:hover:border-[#E11D48] rounded-xl transition-colors"
              aria-label="GitHub"
            >
              <Github size={20} />
            </a>
            <a
              href={SOCIAL_LINKS.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 border border-[#E6E6E6] dark:border-[#222222] hover:border-[#E11D48] dark:hover:border-[#E11D48] rounded-xl transition-colors"
              aria-label="LinkedIn"
            >
              <Linkedin size={20} />
            </a>
            <a
              href={SOCIAL_LINKS.googleScholar}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 border border-[#E6E6E6] dark:border-[#222222] hover:border-[#E11D48] dark:hover:border-[#E11D48] rounded-xl transition-colors"
              aria-label="Google Scholar"
            >
              <BookOpen size={20} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
