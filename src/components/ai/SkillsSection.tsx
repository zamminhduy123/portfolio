import { VariantB } from "@/components/ai/variants/VariantB";

/** Layout: "Featured + index" (my skills as tiles, skills I use as a dense index). */
export function SkillsSection() {
  return (
    <section id="skills" aria-label="Skills" className="scroll-mt-28">
      <VariantB />
    </section>
  );
}
