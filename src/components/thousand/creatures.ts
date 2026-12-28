/* -------------------------------------------------------------------------- */
/*  A thousand little creatures, drawn by code from a few simple parts.       */
/*  Every creature is drawn in its own units: the body is about 1 in radius.  */
/* -------------------------------------------------------------------------- */

export const TAU = Math.PI * 2;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Arrives a little too far, then settles. */
export const pop = (t: number) => {
  const k = clamp(t) - 1;
  return 1 + 2.4 * k ** 3 + 1.4 * k ** 2;
};

type Ctx = CanvasRenderingContext2D;

const COLORS = ["#FF7F61", "#FFC84A", "#7DB8FF", "#4C8DFF", "#9B86F5", "#F79AC0", "#63C6DE", "#EFDCBD", "#5B6475", "#2F323B", "#CBBBF7", "#DB916D"];
const DARK = new Set(["#5B6475", "#2F323B"]);
const BODIES = ["circle", "square", "dome", "drop", "cloud", "flower", "triangle", "tall", "wide", "ghost", "hexagon"] as const;
const TOPS = ["none", "none", "antenna", "antennae", "cat", "bear", "horns", "hat", "party", "tuft", "crown"] as const;
const MOUTHS = ["smile", "smile", "open", "flat", "oh", "cat", "none"] as const;

export interface Creature {
  body: (typeof BODIES)[number];
  top: (typeof TOPS)[number];
  mouth: (typeof MOUTHS)[number];
  color: string;
  eyeColor: string;
  /** Eye centers and radius. */
  eyes: Array<[number, number]>;
  eye: number;
  cheeks: boolean;
  /** Personal rhythm for blinking and bobbing. */
  phase: number;
  /** Decides who leaves first, 0 to 1. */
  luck: number;
}

export function makeCreatures(count: number): Creature[] {
  let seed = 20261227;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pick = <T,>(list: readonly T[]) => list[Math.floor(random() * list.length)];
  return Array.from({ length: count }, () => {
    const color = pick(COLORS);
    const body = pick(BODIES);
    const kind = random();
    const gap = 0.24 + random() * 0.16;
    const y = (body === "triangle" || body === "drop" ? 0.16 : -0.12) + random() * 0.1;
    return {
      body,
      color,
      top: pick(TOPS),
      mouth: pick(MOUTHS),
      eyeColor: DARK.has(color) ? "#FFFFFF" : "#24262D",
      eyes: kind < 0.08 ? [[0, y]] : kind < 0.14 ? [[-0.38, y], [0, y - 0.12], [0.38, y]] : [[-gap, y], [gap, y]],
      eye: kind < 0.08 ? 0.24 : 0.1 + random() * 0.06,
      cheeks: !DARK.has(color) && random() < 0.35,
      phase: random() * 100,
      luck: random(),
    };
  });
}

function ring(ctx: Ctx, radius: (a: number) => [number, number]) {
  ctx.beginPath();
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * TAU;
    const [x, y] = radius(a);
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.closePath();
}

function rounded(ctx: Ctx, points: Array<[number, number]>, r: number) {
  ctx.beginPath();
  const n = points.length;
  ctx.moveTo((points[n - 1][0] + points[0][0]) / 2, (points[n - 1][1] + points[0][1]) / 2);
  points.forEach((p, i) => {
    const next = points[(i + 1) % n];
    ctx.arcTo(p[0], p[1], next[0], next[1], r);
  });
  ctx.closePath();
}

function trace(ctx: Ctx, body: Creature["body"]) {
  switch (body) {
    case "circle":
      return ring(ctx, (a) => [Math.cos(a), Math.sin(a)]);
    case "square":
      ctx.beginPath();
      return ctx.roundRect(-0.9, -0.9, 1.8, 1.8, 0.5);
    case "dome":
      ctx.beginPath();
      return ctx.roundRect(-0.92, -0.95, 1.84, 1.85, [0.92, 0.92, 0.36, 0.36]);
    case "drop":
      ctx.beginPath();
      ctx.moveTo(0, -1.15);
      ctx.bezierCurveTo(0.3, -0.65, 0.92, -0.35, 0.92, 0.2);
      ctx.bezierCurveTo(0.92, 0.72, 0.5, 0.98, 0, 0.98);
      ctx.bezierCurveTo(-0.5, 0.98, -0.92, 0.72, -0.92, 0.2);
      ctx.bezierCurveTo(-0.92, -0.35, -0.3, -0.65, 0, -1.15);
      return ctx.closePath();
    case "cloud":
      return ring(ctx, (a) => {
        const r = 0.84 + 0.14 * Math.abs(Math.sin(a * 4));
        return [r * Math.cos(a) * 1.05, r * Math.sin(a)];
      });
    case "flower":
      return ring(ctx, (a) => {
        const r = 0.88 + 0.13 * Math.cos(a * 6);
        return [r * Math.cos(a), r * Math.sin(a)];
      });
    case "triangle":
      return rounded(ctx, [[0, -1.35], [1.25, 0.92], [-1.25, 0.92]], 0.42);
    case "tall":
      ctx.beginPath();
      return ctx.roundRect(-0.68, -1.05, 1.36, 2.05, 0.68);
    case "wide":
      ctx.beginPath();
      return ctx.roundRect(-1.08, -0.68, 2.16, 1.5, 0.7);
    case "ghost":
      ctx.beginPath();
      ctx.moveTo(-0.86, 0.95);
      ctx.lineTo(-0.86, -0.1);
      ctx.arc(0, -0.1, 0.86, Math.PI, 0);
      ctx.lineTo(0.86, 0.95);
      for (let i = 0; i < 3; i++) ctx.arc(0.573 - i * 0.573, 0.82, 0.287, 0, Math.PI);
      return ctx.closePath();
    case "hexagon":
      return rounded(ctx, Array.from({ length: 6 }, (_, i) => [1.08 * Math.sin((i / 6) * TAU), -1.08 * Math.cos((i / 6) * TAU)] as [number, number]), 0.32);
  }
}

const HEIGHT: Record<Creature["body"], number> = { circle: 1, square: 0.9, dome: 0.95, drop: 0.95, cloud: 0.92, flower: 0.88, triangle: 0.95, tall: 1.05, wide: 0.68, ghost: 0.96, hexagon: 0.98 };

function hat(ctx: Ctx, c: Creature) {
  const y = -HEIGHT[c.body];
  ctx.fillStyle = c.color;
  ctx.strokeStyle = c.color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const line = (width: number, ...p: number[]) => {
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    ctx.quadraticCurveTo(p[2], p[3], p[4], p[5]);
    ctx.stroke();
  };
  const ball = (x: number, by: number, r: number) => {
    ctx.beginPath();
    ctx.arc(x, by, r, 0, TAU);
    ctx.fill();
  };
  switch (c.top) {
    case "antenna":
      line(0.11, 0, y + 0.1, 0, y - 0.2, 0.05, y - 0.42);
      return ball(0.05, y - 0.46, 0.15);
    case "antennae":
      for (const s of [-1, 1]) {
        line(0.1, s * 0.2, y + 0.14, s * 0.28, y - 0.2, s * 0.46, y - 0.36);
        ball(s * 0.48, y - 0.38, 0.13);
      }
      return;
    case "cat":
      for (const s of [-1, 1]) {
        rounded(ctx, [[s * 0.18, y + 0.24], [s * 0.6, y - 0.42], [s * 0.84, y + 0.52]], 0.1);
        ctx.fill();
      }
      return;
    case "bear":
      return [-1, 1].forEach((s) => ball(s * 0.6, y + 0.18, 0.3));
    case "horns":
      ctx.strokeStyle = "#F4E9D6";
      for (const s of [-1, 1]) line(0.17, s * 0.42, y + 0.14, s * 0.74, y - 0.02, s * 0.66, y - 0.32);
      return;
    case "hat":
      ctx.fillStyle = c.color === "#2F323B" ? "#FF7F61" : "#2F323B";
      ctx.beginPath();
      ctx.roundRect(-0.62, y - 0.04, 1.24, 0.17, 0.08);
      ctx.roundRect(-0.36, y - 0.6, 0.72, 0.64, 0.1);
      return ctx.fill();
    case "party":
      ctx.fillStyle = c.color === "#FFC84A" ? "#9B86F5" : "#FFC84A";
      rounded(ctx, [[0, y - 0.78], [0.42, y + 0.14], [-0.42, y + 0.14]], 0.07);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      return ball(0, y - 0.66, 0.12);
    case "tuft":
      for (const s of [-1, 0, 1]) line(0.13, s * 0.08, y + 0.1, s * 0.12, y - 0.16, s * 0.3, y - 0.3 + Math.abs(s) * 0.08);
      return;
    case "crown":
      ctx.fillStyle = c.color === "#FFC84A" ? "#FF7F61" : "#FFC84A";
      ctx.beginPath();
      ctx.moveTo(-0.46, y + 0.12);
      ([[-0.52, -0.4], [-0.22, -0.12], [0, -0.48], [0.22, -0.12], [0.52, -0.4], [0.46, 0.12]] as const).forEach(([x, dy]) => ctx.lineTo(x, y + dy));
      ctx.closePath();
      return ctx.fill();
  }
}

/** Light from the top left, a little shade at the bottom: soft clay. */
function clay(ctx: Ctx, color: string, tall = 1) {
  ctx.fillStyle = color;
  ctx.fill();
  let g = ctx.createRadialGradient(-0.35, -0.5 * tall, 0.05, -0.2, -0.3 * tall, 1.25);
  g.addColorStop(0, "rgba(255,255,255,0.42)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fill();
  g = ctx.createRadialGradient(-0.25, -0.45, 0.85, -0.1, -0.2, 1.9);
  g.addColorStop(0, "rgba(40,20,60,0)");
  g.addColorStop(1, "rgba(40,20,60,0.3)");
  ctx.fillStyle = g;
  ctx.fill();
}

/** Everything but the eyes. They are drawn live, because they look around. */
export function drawCreature(ctx: Ctx, c: Creature) {
  hat(ctx, c);
  trace(ctx, c.body);
  clay(ctx, c.color);
  const y = Math.max(...c.eyes.map((e) => e[1])) + (c.eyes.length === 1 ? 0.48 : 0.3);
  if (c.cheeks) {
    ctx.fillStyle = "rgba(240,70,90,0.28)";
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(s * 0.54, y - 0.04, 0.15, 0.1, 0, 0, TAU);
      ctx.fill();
    }
  }
  ctx.strokeStyle = ctx.fillStyle = c.eyeColor;
  ctx.lineWidth = 0.075;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (c.mouth === "smile") ctx.arc(0, y - 0.1, 0.19, 0.35, Math.PI - 0.35);
  if (c.mouth === "flat") {
    ctx.moveTo(-0.14, y);
    ctx.lineTo(0.14, y);
  }
  if (c.mouth === "cat") {
    ctx.arc(-0.1, y - 0.04, 0.1, 0.1, Math.PI - 0.3);
    ctx.moveTo(0.2, y - 0.03);
    ctx.arc(0.1, y - 0.04, 0.1, 0.1, Math.PI - 0.1);
  }
  if (c.mouth === "oh") ctx.ellipse(0, y + 0.03, 0.09, 0.11, 0, 0, TAU);
  if (c.mouth === "open") {
    ctx.arc(0, y - 0.06, 0.19, 0, Math.PI);
    ctx.closePath();
  }
  if (c.mouth === "oh" || c.mouth === "open") ctx.fill();
  else ctx.stroke();
}
