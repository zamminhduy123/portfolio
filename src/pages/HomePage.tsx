import { useEffect, useRef } from "react";
import { Hero } from "@/components/HeroJourney";
import { About } from "@/components/home/About";
import { Thousand } from "@/components/home/Thousand";
import { Projects } from "@/components/home/Projects";
import { Experiences } from "@/components/home/Experience";
import { Publications } from "@/components/home/Publications";
import { Skills } from "@/components/home/Skills";
import { Contact } from "@/components/home/Contact";
import { PagePath } from "@/components/home/PagePath";

export default function HomePage() {
  const story = useRef<HTMLDivElement>(null);

  // Links such as /#projects from other pages land on the right section
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: "auto" });
  }, []);

  return (
    <main className="bg-white">
      <Hero />
      <div ref={story} className="relative">
        <PagePath within={story} />
        <About />
        <Thousand />
        <Projects />
        <Experiences />
        <Publications />
        <Skills />
        <Contact />
      </div>
    </main>
  );
}
