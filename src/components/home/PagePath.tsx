import { useEffect, useRef, type RefObject } from "react";
import { Mail } from "lucide-react";
import { pathX } from "@/components/hero/JourneyWorld";

/**
 * The line that begins in the hero carries on down the page. It passes every section
 * title (elements marked data-stop) and ends at the contact section (data-end).
 * It turns blue as far as the visitor has read.
 *
 * A pinned section (data-rail) keeps its own stops (data-rail-stop), which stand still
 * on the screen. While it plays, the line walks from its first stop to its last one.
 */
export function PagePath({ within }: { within: RefObject<HTMLElement | null> }) {
  const svg = useRef<SVGSVGElement>(null);
  const base = useRef<SVGPathElement>(null);
  const ink = useRef<SVGPathElement>(null);
  const head = useRef<SVGGElement>(null);
  const dots = useRef<SVGGElement>(null);
  const goal = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = within.current;
    if (!root || !svg.current || !base.current || !ink.current || !head.current || !dots.current || !goal.current) return;
    let length = 0;
    let stops: Array<{ y: number; el: SVGCircleElement }> = [];
    let frame = 0;

    const measure = () => {
      const box = root.getBoundingClientRect();
      const x = pathX(box.width);
      const end = root.querySelector<HTMLElement>("[data-end]");
      if (!end) return;
      const e = end.getBoundingClientRect();
      const ex = e.left + e.width / 2 - box.left;
      const ey = e.top - box.top;
      const drop = Math.min(220, ey * 0.3);
      const d = `M ${x} 0 L ${x} ${ey - drop - 90} C ${x} ${ey - drop * 0.35}, ${ex} ${ey - drop * 0.95}, ${ex} ${ey}`;
      svg.current!.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
      base.current!.setAttribute("d", d);
      ink.current!.setAttribute("d", d);
      length = ink.current!.getTotalLength();
      ink.current!.style.strokeDasharray = `${length}`;
      goal.current!.style.transform = `translate(${ex - 24}px, ${ey}px)`;
      dots.current!.replaceChildren();
      stops = [...root.querySelectorAll<HTMLElement>("[data-stop]")].map((title) => {
        const line = parseFloat(getComputedStyle(title).lineHeight) || 56;
        const y = title.getBoundingClientRect().top - box.top + line / 2;
        const el = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        el.setAttribute("cx", `${x}`);
        el.setAttribute("cy", `${y}`);
        el.setAttribute("r", "6");
        el.setAttribute("stroke-width", "3");
        el.setAttribute("fill", "#FFFFFF");
        el.style.transition = "stroke 0.3s";
        dots.current!.append(el);
        return { y, el };
      });
    };
    /** Length of the path at a given height. */
    const lengthAt = (y: number) => {
      let lo = 0;
      let hi = length;
      for (let i = 0; i < 18; i++) {
        const mid = (lo + hi) / 2;
        if (ink.current!.getPointAtLength(mid).y < y) lo = mid;
        else hi = mid;
      }
      return lo;
    };
    /** How far down the screen the visitor has read. Follows the scroll exactly, so it never trails or jumps. */
    const readTo = () => {
      const view = window.innerHeight;
      let y = view * 0.62;
      const rail = root.querySelector<HTMLElement>("[data-rail]");
      const section = rail?.parentElement;
      if (rail && section) {
        const marks = [...rail.querySelectorAll<HTMLElement>("[data-rail-stop]")];
        const at = marks.map((m) => {
          const b = m.getBoundingClientRect();
          return b.top + b.height / 2;
        });
        const box = section.getBoundingClientRect();
        const progress = (view - rail.offsetHeight - box.top) / Math.max(1, box.height - rail.offsetHeight);
        const step = Math.min(1, Math.max(0, progress)) * (marks.length - 1);
        const i = Math.min(marks.length - 2, Math.floor(step));
        if (marks.length > 1 && at[0] > 0) {
          if (progress <= 0) y = Math.min(y, at[0]);
          else if (progress < 1) y = at[i] + (at[i + 1] - at[i]) * (step - i);
        }
        if (marks.length > 1 && progress >= 1) y = Math.max(y, at[at.length - 1]);
        marks.forEach((m, n) => (m.dataset.passed = String(y >= at[n] - 1)));
      }
      // The last screen can't scroll further, so the line speeds up to reach its end
      const left = document.documentElement.scrollHeight - view - window.scrollY;
      const hurry = 1 - Math.min(1, Math.max(0, left / (view * 0.6)));
      const end = goal.current!.getBoundingClientRect().top + 2;
      return end > y ? y + (end - y) * hurry * hurry : y;
    };
    const tick = () => {
      frame = 0;
      const y = readTo() - root.getBoundingClientRect().top;
      const shown = y <= 0 ? 0 : lengthAt(y);
      ink.current!.style.strokeDashoffset = `${length - shown}`;
      const p = ink.current!.getPointAtLength(shown);
      head.current!.setAttribute("transform", `translate(${p.x} ${p.y})`);
      const arrived = shown > length - 8;
      head.current!.style.opacity = shown > 2 && !arrived ? "1" : "0";
      goal.current!.dataset.arrived = String(arrived);
      stops.forEach((s) => s.el.setAttribute("stroke", p.y >= s.y - 2 ? "#0A66FF" : "#DADDE4"));
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const remeasure = () => {
      measure();
      ask();
    };
    remeasure();
    const resizeObserver = new ResizeObserver(remeasure);
    resizeObserver.observe(root);
    window.addEventListener("scroll", ask, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", ask);
    };
  }, [within]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
      <svg ref={svg} className="absolute inset-0 w-full h-full" fill="none">
        <path ref={base} stroke="#E6E8ED" strokeWidth="3" strokeLinecap="round" />
        <path ref={ink} stroke="#0A66FF" strokeWidth="3" strokeLinecap="round" />
        <g ref={dots} />
        <g ref={head} style={{ opacity: 0 }}>
          <circle r="13" fill="#0A66FF" opacity="0.14" />
          <circle r="8" fill="#FFFFFF" />
          <circle r="5.5" fill="#0A66FF" />
        </g>
      </svg>
      <div
        ref={goal}
        className="absolute left-0 top-0 w-12 h-12 rounded-full bg-white border-[3px] border-[#E6E8ED] text-black/40 flex items-center justify-center transition-colors duration-500 data-[arrived=true]:bg-[#0A66FF] data-[arrived=true]:border-[#0A66FF] data-[arrived=true]:text-white"
      >
        <Mail className="w-5 h-5" />
      </div>
    </div>
  );
}
