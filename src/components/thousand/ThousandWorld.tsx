import { useEffect, useRef, type MutableRefObject, type RefObject } from "react";
import { TAU, clamp, drawCreature, makeCreatures, mix, pop, smooth, type Creature } from "./creatures";
import type { LittleDuy } from "./littleDuy";

/* -------------------------------------------------------------------------- */
/*  A full stop bursts into a thousand things. They fall asleep, and Duy      */
/*  steps out with one hat after another. Scrolling moves through the scenes. */
/* -------------------------------------------------------------------------- */

const COUNT = 1000;

/** One picture with every creature on it, so a thousand of them stay cheap. */
const CELL = 84;
const COLUMNS = 40;
const UNIT = CELL / 3.1;

/** Where the products stand around him in the last scene, and how much they float. */
const PLACES = [
  { x: -0.345, y: -0.25, tilt: -4, depth: 14 },
  { x: 0.315, y: -0.29, tilt: 3, depth: 20 },
  { x: -0.33, y: 0.13, tilt: 3, depth: 22 },
  { x: 0.32, y: 0.09, tilt: -3, depth: 12 },
];

interface Props {
  sectionRef: RefObject<HTMLElement | null>;
  /** One element of text per scene. */
  textRefs: MutableRefObject<Array<HTMLElement | null>>;
  /** The products of the last scene. */
  cardRefs: MutableRefObject<Array<HTMLElement | null>>;
  /** The full stop of the first headline. */
  stopRef: RefObject<HTMLElement | null>;
  countRef: RefObject<HTMLElement | null>;
  scenes: number;
}

export function ThousandWorld({ sectionRef, textRefs, cardRefs, stopRef, countRef, scenes }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const duyRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const duyCanvas = duyRef.current;
    const ctx = canvas?.getContext("2d");
    const section = sectionRef.current;
    const stage = canvas?.parentElement;
    if (!canvas || !duyCanvas || !ctx || !section || !stage) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const last = scenes - 1;

    let W = 1;
    let H = 1;
    let ratio = 1;
    let time = 0;
    let shown = -1; // smoothed scroll position in scenes
    let gone = false;

    let creatures: Creature[] = [];
    let atlas: HTMLCanvasElement | null = null;
    let duy: LittleDuy | null = null;
    let portrait: HTMLImageElement | null = null; // for browsers without 3D

    /** Heavy things wait until the visitor is close. */
    const prepare = () => {
      creatures = makeCreatures(COUNT);
      atlas = document.createElement("canvas");
      atlas.width = CELL * COLUMNS;
      atlas.height = CELL * Math.ceil(COUNT / COLUMNS);
      const paint = atlas.getContext("2d")!;
      creatures.forEach((c, i) => {
        paint.setTransform(UNIT, 0, 0, UNIT, ((i % COLUMNS) + 0.5) * CELL, (Math.floor(i / COLUMNS) + 0.6) * CELL);
        drawCreature(paint, c);
      });
      import("./littleDuy")
        .then(({ createLittleDuy }) => {
          if (gone) return;
          duy = createLittleDuy(duyCanvas);
          layout();
          duy.render(2, 0, [0, 0]); // warm up, so the first real frame is quick
          step(0);
        })
        .catch(() => {
          portrait = new Image();
          portrait.src = "/little-duy.webp";
        });
    };

    /* ---------- where things stand ---------- */

    let wide = true;
    let pitch = 30;
    let focus = { x: 0, y: 0 };
    let edge = 0; // the crowd stops here, so the text stays clear
    let area = { x: 0, w: 1, h: 1 }; // the part of the stage that belongs to the pictures
    let spots: Array<{ x: number; y: number; far: number }> = [];

    const layout = () => {
      wide = W >= 900;
      if (wide) {
        edge = Math.max(0, (W - 1280) / 2) + 80 + (W >= 1280 ? 448 : 400) + 8;
        focus = { x: (edge + W) / 2 + 10, y: H * 0.5 };
        area = { x: focus.x - (W - focus.x), w: (W - focus.x) * 2, h: H };
      } else {
        edge = H * 0.54;
        focus = { x: W / 2, y: H * 0.28 };
        area = { x: 0, w: W, h: edge };
      }
      Object.assign(duyCanvas.style, { left: `${area.x}px`, top: "0px", width: `${area.w}px`, height: `${area.h}px` });
      duy?.resize(area.w, area.h, Math.min(ratio, wide ? 2 : 1.75));

      const card = Math.min(area.w * 0.29, 270);
      cardRefs.current.forEach((el, i) => {
        if (!el || !PLACES[i]) return;
        el.style.width = `${card}px`;
        el.style.left = `${focus.x + PLACES[i].x * Math.min(area.w, 960) - card / 2}px`;
        el.style.top = `${area.h * (0.5 + PLACES[i].y * (wide ? 1 : 0.95)) - card * 0.31}px`;
      });

      const halfW = wide ? W - focus.x : W / 2;
      const halfH = wide ? H / 2 : edge - focus.y;
      pitch = clamp(Math.sqrt((4 * halfW * halfH) / COUNT) * 1.14, 25, 44);
      // The nearest thousand places of a honeycomb, measured in the shape of the stage
      const all: typeof spots = [];
      for (let row = -40; row <= 40; row++) {
        for (let col = -50; col <= 50; col++) {
          const x = (col + (row & 1 ? 0.5 : 0)) * pitch;
          const y = row * pitch * 0.94;
          all.push({ x, y, far: Math.max(Math.abs(x) / halfW, Math.abs(y) / halfH) + Math.hypot(x, y) * 1e-5 });
        }
      }
      all.sort((a, b) => a.far - b.far);
      spots = all.slice(0, COUNT);
      const reach = spots[spots.length - 1].far;
      spots.forEach((s) => (s.far = Math.hypot(s.x / halfW, s.y / halfH) / (reach * 1.35)));
    };

    /** 1 where the crowd may stand, 0 behind the text. */
    const room = (x: number, y: number) => (wide ? smooth(edge, edge + W * 0.11, x) : 1 - smooth(edge - H * 0.09, edge, y));

    /* ---------- the visitor ---------- */

    const pointer = { x: 0, y: 0, on: false };
    const lens = { x: 0, y: 0, power: 0 };
    const gaze = { x: 0, y: 0 };

    const blink = (phase: number, every: number) => {
      const t = (time + phase) % every;
      return t < 0.16 ? Math.abs(t / 0.08 - 1) : 1;
    };

    const drawCrowd = () => {
      if (!atlas) return;
      const small = pitch * 0.4;
      const reach = wide ? Math.min(210, W * 0.15) : 105; // how wide the lens is
      const k = 1.9 * lens.power;
      const spread = mix(1.7, 1, smooth(0.5, 0.95, shown));
      const gather = smooth(1.52, 1.84, shown); // the dots run to the middle
      const dots = new Path2D();
      const darkEyes = new Path2D();
      const lightEyes = new Path2D();
      const glints = new Path2D();
      for (let i = 0; i < spots.length; i++) {
        const c = creatures[i];
        const s = spots[i];
        let x = focus.x + s.x * spread;
        let y = focus.y + s.y * spread;
        const fit = room(x, y);
        if (fit < 0.14) continue;
        const arrive = clamp((shown - 0.52 - s.far * 0.3 - c.luck * 0.06) / 0.12);
        if (arrive <= 0) continue;
        // The lens: things near the cursor come closer
        let zoom = 1;
        const dx = x - lens.x;
        const dy = y - lens.y;
        const d = Math.hypot(dx, dy);
        if (k > 0.01 && d < reach) {
          const push = (k + 1) / ((k * d) / reach + 1);
          x = lens.x + dx * push;
          y = lens.y + dy * push;
          zoom = Math.sqrt((push * push * push) / (k + 1));
        }
        // Eyes close, then it shrinks to a dot
        const no = clamp((shown - 1.28 - c.luck * 0.16 - (1 - s.far) * 0.06) / 0.12);
        const asleep = smooth(0, 0.35, no);
        const shrunk = smooth(0.3, 1, no);
        if (shrunk > 0.02 && gather < 1) {
          const r = 2.3 * shrunk * fit * (1 - gather * 0.6);
          const px = mix(x, focus.x, gather);
          const py = mix(y, focus.y + H * 0.1 * gather, gather);
          dots.moveTo(px + r, py);
          dots.arc(px, py, r, 0, TAU);
        }
        const r = small * zoom * pop(arrive) * fit * (1 - shrunk);
        if (r < 0.7 || x < -r * 2 || y < -r * 2 || x > W + r * 2 || y > H + r * 2) continue;
        const cy = y + r * 0.18 + (still ? 0 : Math.sin(time * 1.7 + c.phase) * r * 0.05);
        if (r * ratio > UNIT * 1.15) {
          ctx.setTransform(r * ratio, 0, 0, r * ratio, x * ratio, cy * ratio);
          drawCreature(ctx, c);
        } else {
          ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
          const size = (r * CELL) / UNIT;
          ctx.drawImage(atlas, (i % COLUMNS) * CELL, Math.floor(i / COLUMNS) * CELL, CELL, CELL, x - size * 0.5, cy - size * 0.6, size, size);
        }
        const gx = gaze.x - x;
        const gy = gaze.y - cy;
        const g = Math.hypot(gx, gy) || 1;
        const pull = Math.min(1, g / 60);
        const open = Math.max(0.12, (still ? 1 : blink(c.phase, 3.4 + c.luck * 3)) * (1 - asleep));
        const er = Math.max(c.eye * r, 0.55);
        const path = c.eyeColor === "#FFFFFF" ? lightEyes : darkEyes;
        for (const [ex, ey] of c.eyes) {
          const px = x + (ex + (gx / g) * pull * 0.11) * r;
          const py = cy + (ey + (gy / g) * pull * 0.1) * r;
          path.moveTo(px + er, py);
          path.ellipse(px, py, er, er * 1.12 * open, 0, 0, TAU);
          if (r > 13 && path === darkEyes && open > 0.6) {
            const hr = er * 0.34;
            glints.moveTo(px - er * 0.28 + hr, py - er * 0.4);
            glints.arc(px - er * 0.28, py - er * 0.4, hr, 0, TAU);
          }
        }
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.fillStyle = "#24262D";
      ctx.fill(darkEyes);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill(lightEyes);
      ctx.fill(glints);
      ctx.fillStyle = "#D3D7DF";
      ctx.fill(dots);
    };

    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (shown > 0.5 && shown < 1.9) drawCrowd();

      // The full stop leaves its sentence, lands in the middle and bursts
      const burst = smooth(0.52, 0.64, shown);
      if (burst < 1) {
        const box = canvas.getBoundingClientRect();
        const mark = stopRef.current?.getBoundingClientRect();
        const from = mark ? { x: mark.left - box.left + mark.width / 2, y: mark.top - box.top + mark.height / 2, r: mark.width / 2 } : { ...focus, r: 6 };
        const trip = smooth(0.08, 0.54, shown);
        const x = mix(from.x, focus.x, trip);
        const y = mix(from.y, focus.y, trip) - Math.sin(Math.PI * trip) * H * 0.12;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.globalAlpha = 1 - burst;
        ctx.fillStyle = "#0A66FF";
        ctx.beginPath();
        ctx.arc(x, y, mix(from.r, pitch * 0.55, trip) * (1 + burst * 5), 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      if (duy) {
        const look: [number, number] = [clamp((gaze.x - focus.x) / (W * 0.4), -1, 1), clamp((gaze.y - focus.y) / (H * 0.5), -1, 1)];
        const visible = shown > 1.6;
        duyCanvas.style.visibility = visible ? "visible" : "hidden";
        if (visible) duy.render(shown, still ? 1 : time, look);
      } else if (portrait?.complete && portrait.naturalWidth && shown > 1.6) {
        const size = Math.min(area.w, area.h) * 0.9;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.globalAlpha = smooth(1.6, 1.85, shown);
        ctx.drawImage(portrait, focus.x - size / 2, area.h / 2 - size / 2, size, size);
        ctx.globalAlpha = 1;
      }
    };

    /* ---------- scroll and time ---------- */

    const target = () => {
      const rect = section.getBoundingClientRect();
      const goal = clamp((window.innerHeight - H - rect.top) / Math.max(1, rect.height - H)) * last;
      return still ? Math.round(goal) : goal;
    };
    const reachable = (el: HTMLElement, on: boolean) => {
      el.style.pointerEvents = on ? "auto" : "none";
      if (el.dataset.on === String(on)) return;
      el.dataset.on = String(on);
      const links = el.matches("a") ? [el] : [...el.querySelectorAll<HTMLElement>("a, button")];
      links.forEach((link) => (link.tabIndex = on ? 0 : -1));
    };
    const layPage = () => {
      textRefs.current.forEach((el, i) => {
        if (!el) return;
        const d = shown - i;
        const a = 1 - smooth(0.24, 0.44, Math.abs(d));
        el.style.opacity = a.toFixed(3);
        el.style.transform = still ? "none" : `translateY(${(-d * 46).toFixed(1)}px)`;
        reachable(el, a > 0.5);
      });
      cardRefs.current.forEach((el, i) => {
        if (!el || !PLACES[i]) return;
        const t = clamp((shown - (last - 0.36 + i * 0.05)) / 0.2);
        const { tilt, depth } = PLACES[i];
        const px = still ? 0 : ((gaze.x - focus.x) / W) * depth;
        const py = still ? 0 : ((gaze.y - focus.y) / H) * depth + Math.sin(time * 0.9 + i * 1.7) * 4;
        el.style.opacity = smooth(0, 0.6, t).toFixed(3);
        el.style.transform = `translate(${px.toFixed(1)}px, ${(py + (1 - t) * 60).toFixed(1)}px) rotate(${tilt}deg) scale(${(0.7 + 0.3 * pop(t)).toFixed(3)})`;
        reachable(el, t > 0.7);
      });
      if (countRef.current) {
        const n = Math.max(1, Math.round(COUNT * smooth(0.5, 0.96, shown)));
        countRef.current.textContent = n.toLocaleString("en-US");
      }
    };
    const step = (dt: number) => {
      time += dt;
      const goal = target();
      shown = shown < 0 || still ? goal : goal + (shown - goal) * Math.exp(-11 * dt);
      if (Math.abs(shown - goal) < 0.0005) shown = goal;
      // With no cursor on the crowd, the lens takes a slow walk of its own
      const inside = pointer.on && room(pointer.x, pointer.y) > 0.3;
      const roam = { x: focus.x + Math.sin(time * 0.43) * (wide ? W * 0.17 : W * 0.3), y: focus.y + Math.sin(time * 0.61 + 1) * H * (wide ? 0.27 : 0.13) };
      const at = inside ? pointer : roam;
      const ease = 1 - Math.exp(-(inside ? 14 : 3) * dt);
      lens.x += (at.x - lens.x) * ease;
      lens.y += (at.y - lens.y) * ease;
      const wanted = still ? 0 : smooth(0.84, 0.98, shown) * (1 - smooth(1.2, 1.34, shown));
      lens.power += (wanted - lens.power) * (1 - Math.exp(-9 * dt));
      const eyes = pointer.on ? pointer : shown < 1.5 ? lens : { x: focus.x + Math.sin(time * 0.7) * W * 0.22, y: focus.y + Math.cos(time * 0.9) * H * 0.12 };
      gaze.x += (eyes.x - gaze.x) * (1 - Math.exp(-7 * dt));
      gaze.y += (eyes.y - gaze.y) * (1 - Math.exp(-7 * dt));
      layPage();
      draw();
    };

    const resize = () => {
      W = canvas.clientWidth || 1;
      H = canvas.clientHeight || 1;
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * ratio);
      canvas.height = Math.round(H * ratio);
      layout();
      if (!time) {
        Object.assign(lens, focus);
        Object.assign(gaze, focus);
      }
      step(0);
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerType !== "mouse") return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = ev.clientX - rect.left;
      pointer.y = ev.clientY - rect.top;
      pointer.on = true;
    };
    const onLeave = () => {
      pointer.on = false;
    };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);

    let frame = 0;
    let before = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = before ? Math.min((now - before) / 1000, 0.05) : 0;
      before = now;
      step(dt);
    };
    // Only run while on screen
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      before = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(loop);
    });
    visibility.observe(canvas);
    const approach = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        approach.disconnect();
        prepare();
      },
      { rootMargin: "900px" },
    );
    approach.observe(section);

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      visibility.disconnect();
      approach.disconnect();
      resizeObserver.disconnect();
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      duy?.dispose();
    };
  }, [sectionRef, textRefs, cardRefs, stopRef, countRef, scenes]);

  return (
    <>
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 w-full h-full" />
      <canvas
        ref={duyRef}
        className="absolute z-10 pointer-events-none"
        style={{ visibility: "hidden" }}
        role="img"
        aria-label="A small clay figure of Duy. He wears a captain’s hat, a beret, a wizard hat, a hard hat and a graduation cap, and at the end all five at once."
      />
    </>
  );
}
