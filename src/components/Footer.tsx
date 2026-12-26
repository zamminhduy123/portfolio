import { NAME } from "@/const/my-info";

const LINKS = [
  { label: "About", id: "about" },
  { label: "Projects", id: "projects" },
  { label: "Experience", id: "experience" },
  { label: "Research", id: "publications" },
  { label: "Skills", id: "skills" },
  { label: "Contact", id: "contact" },
];

export function Footer() {
  return (
    <footer className="bg-white border-t border-black/[0.07]">
      <div className="max-w-7xl mx-auto px-6 md:px-20 py-8 flex flex-col md:flex-row md:items-center justify-between gap-5 text-sm text-black/60">
        <p>
          © {new Date().getFullYear()} {NAME}
        </p>
        <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Sections">
          {LINKS.map((link) => (
            <a key={link.id} href={`/#${link.id}`} className="hover:text-black transition-colors">
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
