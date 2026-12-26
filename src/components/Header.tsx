import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { NAME } from "@/const/my-info";

interface HeaderProps {
  theme: "light" | "dark";
  toggleTheme: () => void;
}

export function Header({ theme, toggleTheme }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: "Home", to: "/" },
    { label: "Services", to: "/services" },
    { label: "AI Repository", to: "/ai" },
    { label: "Publications", to: "/publications" },
    // { label: "Learnings", to: "/learnings" },
  ];

  const linkBase =
    "text-sm text-black/65 hover:text-black transition-colors relative";

  const linkActive = "text-[#0B0B0C] font-medium";

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 border-b border-black/[0.07]">
      <div className="max-w-7xl mx-auto px-6 md:px-20">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 text-lg tracking-[-0.02em] font-semibold text-[#0B0B0C]">
            {/* <img 
              src="/icon.ico" 
              alt="Logo" 
              className="w-8 h-8 md:w-10 md:h-10 rounded-lg object-cover"
            /> */}
            {NAME}
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-10">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  `${linkBase} ${isActive ? linkActive : ""}`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Controls */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* <button
              onClick={toggleTheme}
              className="p-2 hover:bg-[#FAFAFA] dark:hover:bg-[#1a1a1a] rounded-lg transition-colors"
              aria-label="Toggle theme"
            >
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button> */}

            <a
              href="/cv.pdf"
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center h-9 px-4 rounded-full bg-[#0B0B0C] text-white text-sm font-medium hover:bg-black/85 transition-colors"
            >
              Résumé
            </a>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden w-10 h-10 -mr-2 inline-flex items-center justify-center rounded-full hover:bg-black/[0.04] transition-colors cursor-pointer"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-black/[0.07] py-4">
            <nav className="flex flex-col gap-4">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === "/"}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `text-base transition-colors py-1.5 text-black/70 hover:text-black ${
                      isActive ? linkActive : ""
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}

              <a
                href="/cv.pdf"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center h-11 px-5 rounded-full bg-[#0B0B0C] text-white text-sm font-medium"
              >
                Download résumé
              </a>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
