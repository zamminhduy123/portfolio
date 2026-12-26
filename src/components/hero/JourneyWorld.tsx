import { useEffect, useRef, type MutableRefObject, type RefObject } from "react";
import { CanBus, Watcher, score, type Attack, type Weights } from "./canBus";
import detector from "./detector.json";

/* -------------------------------------------------------------------------- */
/*  One drawing of the whole path: laptop, car, phone, page.                  */
/*  Scrolling moves a camera along it.                                        */
/* -------------------------------------------------------------------------- */

const LABELS = ["Zalo PC", "Car security research", "Topokkey", "DichPDF"];

const COLOR = {
  blue: "#0A66FF",
  red: "#E11D48",
  ink: "#0B0B0C",
  text: "#3A3D45",
  muted: "#6B6F78",
  line: "#DADDE4",
};

// Where each object stands in the drawing, for wide and for tall screens
const WIDE: Point[] = [[0, 0], [760, 46], [1470, -10], [2130, 30]];
const TALL: Point[] = [[0, 0], [640, 40], [600, 640], [20, 660]];
// Width and height the camera should fit
const SIZE: Point[] = [[560, 370], [580, 300], [290, 500], [350, 460]];

type Point = [number, number];

const NET = detector as Weights;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeOut = (t: number) => 1 - (1 - clamp(t)) ** 3;

/** Where the line runs down the page, measured from the left edge. */
export const pathX = (width: number) => Math.max(0, (width - 1280) / 2) + 40;

/** The attack detector: a real neural network that decides about every message. */
class Guard {
  private bus = new CanBus(Date.now() % 1e6);
  private watcher = new Watcher();
  constructor() {
    for (let i = 0; i < 260; i++) this.watcher.accept(this.bus.next());
  }
  /** Sends a burst at the car and returns the verdict on each hostile message. */
  attack(kind: Attack, count: number): boolean[] {
    this.bus.attack(kind, count);
    const blocked: boolean[] = [];
    for (let guard = 0; blocked.length < count && guard < 4000; guard++) {
      const frame = this.bus.next();
      const caught = score(this.watcher.look(frame), NET) >= NET.threshold;
      if (!caught) this.watcher.accept(frame);
      if (frame.attack) blocked.push(caught);
    }
    return blocked;
  }
}

export interface WorldApi {
  attack: () => void;
}

interface Props {
  sectionRef: RefObject<HTMLElement | null>;
  /** One element of text per stop, the intro first. */
  textRefs: MutableRefObject<Array<HTMLElement | null>>;
  apiRef: MutableRefObject<WorldApi | null>;
  onTally: (blocked: number, sent: number) => void;
  /** Called when an object on the first screen is clicked. */
  onOpen: (stop: number) => void;
}

export function JourneyWorld({ sectionRef, textRefs, apiRef, onTally, onOpen }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tell = useRef({ onTally, onOpen });
  tell.current = { onTally, onOpen };

  useEffect(() => {
    const canvas = canvasRef.current;
    const screen = canvas?.getContext("2d");
    const section = sectionRef.current;
    if (!canvas || !screen || !section) return;
    let ctx = screen;
    // Fading objects are drawn here first, so they fade as one picture
    const layer = document.createElement("canvas");
    const layerCtx = layer.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sans = `${getComputedStyle(document.body).fontFamily}, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", "Noto Sans CJK KR", sans-serif`;

    let W = 1;
    let H = 1;
    let time = 0;
    let shown = -1; // smoothed scroll position, 0 to 4
    const alive = [0, 0, 0, 0]; // seconds each object has been in view
    const lifted = [0, 0, 0, 0]; // how far the cursor has picked each object up
    let hovered = -1;
    let birth = 0; // seconds since the page opened, for the entrance

    /* ---------- drawing kit, in the units of the drawing ---------- */

    let alpha = 1;
    const box = (x: number, y: number, w: number, h: number, r: number, fill: string, a = 1) => {
      if (a <= 0.003 || w <= 0 || h <= 0) return;
      ctx.globalAlpha = alpha * a;
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
      ctx.fill();
    };
    const dot = (x: number, y: number, r: number, fill: string, a = 1) => {
      if (a <= 0.003 || r <= 0) return;
      ctx.globalAlpha = alpha * a;
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };
    const write = (str: string, x: number, y: number, size: number, fill: string, a = 1, weight = 400, align: CanvasTextAlign = "left") => {
      if (a <= 0.003) return 0;
      ctx.globalAlpha = alpha * a;
      ctx.fillStyle = fill;
      ctx.font = `${weight} ${size}px ${sans}`;
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      ctx.fillText(str, x, y);
      return ctx.measureText(str).width;
    };
    const width = (str: string, size: number, weight = 400) => {
      ctx.font = `${weight} ${size}px ${sans}`;
      return ctx.measureText(str).width;
    };
    const shade = (x0: number, y0: number, x1: number, y1: number, stops: Array<[number, string]>) => {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      stops.forEach(([at, color]) => g.addColorStop(at, color));
      return g;
    };
    const panel = (x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.fill();
    };
    const rim = (x: number, y: number, w: number, h: number, r: number, color: string | CanvasGradient, line = 1) => {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = line;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.stroke();
    };
    const ground = (x: number, y: number, rx: number, ry: number, a: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, `rgba(20,24,40,${a})`);
      g.addColorStop(0.55, `rgba(20,24,40,${a * 0.35})`);
      g.addColorStop(1, "rgba(20,24,40,0)");
      ctx.globalAlpha = alpha;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    /* ---------- 1. the laptop ---------- */

    const CHAT = [
      { me: false, text: "Dinner tonight?" },
      { me: true, text: "Yes! 7 pm?" },
      { me: false, text: "Perfect. I’ll book a table" },
      { me: true, text: "On my way!" },
    ];
    const laptop = (t: number) => {
      ground(0, 158, 330, 26, 0.16);
      ground(0, 154, 270, 7, 0.3);
      // Lid: aluminium edge, black glass, screen
      panel(-243, -178, 486, 322, 21, shade(-243, 0, 243, 0, [[0, "#8E949F"], [0.08, "#D9DCE2"], [0.5, "#B4B9C3"], [0.92, "#DDE0E6"], [1, "#878D99"]]));
      panel(-241, -176, 482, 320, 19.5, "#0E0F13");
      dot(0, -169.5, 1.8, "#2F3440");
      const sx = -233;
      const sy = -163;
      const sw = 466;
      const sh = 294;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, [11, 11, 3, 3]);
      ctx.clip();
      panel(sx, sy, sw, sh, 0, "#FFFFFF");
      panel(sx, sy, 146, sh, 0, shade(0, sy, 0, sy + sh, [[0, "#F2F5FA"], [1, "#E9EEF6"]]));
      ["#FF6A5E", "#FFC24B", "#3FCF7F"].forEach((c, i) => dot(sx + 16 + i * 13, sy + 16, 4, c));
      box(sx + 12, sy + 32, 122, 23, 8, "#FFFFFF");
      write("Search", sx + 24, sy + 44, 10.5, COLOR.muted);
      const people: Array<[string, string]> = [["#F6B73C", "L"], ["#37B58C", "M"], ["#8E7BEF", "H"], ["#F27D72", "T"], ["#59A7F2", "K"]];
      people.forEach(([c, letter], i) => {
        const y = sy + 82 + i * 43;
        if (i === 1) box(sx + 7, y - 19.5, 132, 39, 10, "#D7E5FF");
        dot(sx + 28, y, 13, c);
        write(letter, sx + 28, y + 0.5, 11.5, "#FFFFFF", 1, 600, "center");
        box(sx + 50, y - 9, 42 + ((i * 17) % 26), 6, 3, "#A3ABBB");
        box(sx + 50, y + 4, 58 + ((i * 23) % 14), 5, 2.5, "#CDD4E0");
        if (i === 0 || i === 3) dot(sx + 128, y - 5, 4, COLOR.blue);
      });
      dot(sx + 170, sy + 25, 12, people[1][0]);
      write("M", sx + 170, sy + 25.5, 11, "#FFFFFF", 1, 600, "center");
      write("Minh", sx + 190, sy + 20, 13, COLOR.ink, 1, 600);
      write("Online", sx + 190, sy + 34, 9.5, "#2A9D76");
      box(sx + 146, sy + 49, 320, 1, 0, "#E8EBF1");
      const loop = still ? 9 : t % 9;
      const fadeOut = 1 - smooth(8.4, 8.9, still ? 0 : loop);
      const right = sx + sw - 18;
      CHAT.forEach((m, i) => {
        const at = 0.35 + i * 1.15;
        const a = easeOut((loop - at) / 0.45) * fadeOut;
        const w = width(m.text, 14, 500) + 28;
        const x = m.me ? right - w : sx + 164;
        const y = sy + 82 + i * 45;
        // Three dots while the other person is typing
        if (!m.me && !still && loop > at - 0.75 && loop < at) {
          box(sx + 164, y - 14, 50, 28, 14, "#EDF0F5", smooth(at - 0.75, at - 0.6, loop));
          for (let k = 0; k < 3; k++) dot(sx + 179 + k * 10, y + Math.sin(time * 9 - k * 0.9) * 1.6, 2.6, "#9AA2B1");
        }
        ctx.save();
        ctx.translate(m.me ? right : sx + 164, y + 17);
        ctx.scale(0.9 + 0.1 * a, 0.9 + 0.1 * a);
        ctx.translate(-(m.me ? right : sx + 164), -(y + 17));
        if (a > 0.003) {
          ctx.globalAlpha = alpha * a;
          ctx.fillStyle = m.me ? shade(0, y - 17, 0, y + 17, [[0, "#2B7BFF"], [1, "#0A5CF0"]]) : "#EDF0F5";
          ctx.beginPath();
          ctx.roundRect(x, y - 17, w, 34, m.me ? [17, 17, 5, 17] : [17, 17, 17, 5]);
          ctx.fill();
          write(m.text, x + 14, y + 0.5, 14, m.me ? "#FFFFFF" : COLOR.ink, a, 500);
        }
        ctx.restore();
      });
      write("Seen", right - 2, sy + 82 + 3 * 45 + 27, 9.5, COLOR.muted, smooth(5.1, 5.5, loop) * fadeOut, 400, "right");
      rim(sx + 164.5, sy + sh - 37.5, 283, 25, 12.5, "#DCE1EA");
      write("Write a message", sx + 178, sy + sh - 24.5, 10.5, "#9AA2B1");
      // A breath of light on the glass
      ctx.globalAlpha = alpha;
      ctx.fillStyle = shade(sx, sy, sx + 330, sy + 260, [[0, "rgba(255,255,255,0.34)"], [0.42, "rgba(255,255,255,0.05)"], [0.43, "rgba(255,255,255,0)"], [1, "rgba(255,255,255,0)"]]);
      ctx.fillRect(sx, sy, sw, sh);
      ctx.restore();
      // Base: a thin wedge of aluminium
      ctx.globalAlpha = alpha;
      ctx.fillStyle = shade(0, 143, 0, 160, [[0, "#F1F3F6"], [0.3, "#D5D9E0"], [0.8, "#A9AFBA"], [1, "#7D838F"]]);
      ctx.beginPath();
      ctx.moveTo(-284, 143);
      ctx.lineTo(284, 143);
      ctx.bezierCurveTo(284, 152, 272, 158, 252, 159);
      ctx.lineTo(-252, 159);
      ctx.bezierCurveTo(-272, 158, -284, 152, -284, 143);
      ctx.fill();
      ctx.fillStyle = shade(-284, 0, 284, 0, [[0, "rgba(70,76,90,0.45)"], [0.05, "rgba(70,76,90,0)"], [0.95, "rgba(70,76,90,0)"], [1, "rgba(70,76,90,0.45)"]]);
      ctx.fill();
      ctx.fillStyle = shade(-46, 0, 46, 0, [[0, "#8F96A3"], [0.12, "#C3C8D1"], [0.88, "#C3C8D1"], [1, "#8F96A3"]]);
      ctx.beginPath();
      ctx.roundRect(-46, 143, 92, 6, [0, 0, 6, 6]);
      ctx.fill();
    };

    /* ---------- 2. the car ---------- */

    const guard = new Guard();
    interface Shot {
      age: number;
      blocked: boolean;
      told: boolean;
      spin: number;
    }
    let shots: Shot[] = [];
    let sent = 0;
    let stopped = 0;
    let hit = 0;
    let nextWave = 1.2;
    const KINDS: Attack[] = ["spoof", "flood", "fuzz"];
    let wave = 0;
    const launch = (count: number) => {
      guard.attack(KINDS[wave++ % 3], count).forEach((blocked, i) => shots.push({ age: -i * 0.17, blocked, told: false, spin: ((i * 0.618) % 1) - 0.5 }));
    };
    apiRef.current = {
      attack: () => {
        launch(10);
        nextWave = time + 9;
      },
    };

    const GUARD_X = -108;
    const BUS_Y = -4;
    const REAR = -266;
    const PARTS: Array<{ x: number; y: number; name: string; lx: number; ly: number }> = [
      { x: -12, y: -62, name: "Doors", lx: -46, ly: 0 },
      { x: 58, y: 44, name: "Brakes", lx: -46, ly: 0 },
      { x: 104, y: -34, name: "Steering", lx: -50, ly: 0 },
      { x: 206, y: BUS_Y, name: "Engine", lx: 16, ly: -36 },
    ];
    let roll = 0; // the wheels turn while the camera travels
    const carBody = () => {
      ctx.beginPath();
      ctx.moveTo(-250, 64);
      ctx.bezierCurveTo(-266, 60, -270, 44, -269, 26);
      ctx.bezierCurveTo(-268, 4, -266, -14, -254, -27);
      ctx.bezierCurveTo(-246, -35, -232, -38, -214, -41);
      ctx.bezierCurveTo(-164, -78, -110, -102, -36, -105);
      ctx.bezierCurveTo(30, -107, 74, -86, 122, -48);
      ctx.bezierCurveTo(176, -43, 226, -32, 250, -11);
      ctx.bezierCurveTo(266, 2, 271, 24, 269, 42);
      ctx.bezierCurveTo(268, 56, 262, 63, 248, 64);
      ctx.lineTo(223, 64);
      ctx.arc(170, 66, 53, -0.04, Math.PI + 0.04, true);
      ctx.lineTo(-117, 64);
      ctx.arc(-170, 66, 53, -0.04, Math.PI + 0.04, true);
      ctx.closePath();
    };
    const wheel = (x: number) => {
      const y = 68;
      dot(x, y, 45, "#15171C");
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "#33373F";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 41, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = shade(x - 34, y - 34, x + 34, y + 34, [[0, "#F4F5F8"], [0.5, "#C2C7D0"], [1, "#8F96A3"]]);
      ctx.beginPath();
      ctx.arc(x, y, 34.5, 0, Math.PI * 2);
      ctx.fill();
      dot(x, y, 31.5, "#23262D");
      dot(x, y, 19, "#4B505B");
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(roll);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = shade(-32, -32, 32, 32, [[0, "#FAFBFC"], [1, "#AEB4BF"]]);
      for (let i = 0; i < 5; i++) {
        ctx.rotate((Math.PI * 2) / 5);
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(side * 1.2, -5);
          ctx.lineTo(side * 9.5, -32.4);
          ctx.lineTo(side * 4.6, -33.2);
          ctx.lineTo(side * -0.4, -7);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
      dot(x, y, 7.5, "#DDE0E6");
      dot(x, y, 4.5, "#8F96A3");
    };
    const car = (t: number, near: number) => {
      ground(0, 116, 330, 24, 0.17);
      ground(-170, 113, 58, 7, 0.45);
      ground(170, 113, 58, 7, 0.45);
      ground(0, 112, 250, 8, 0.28);
      // Inside of the wheel arches and the floor
      dot(-170, 66, 54, "#1B1D23");
      dot(170, 66, 54, "#1B1D23");
      box(-120, 40, 240, 32, 6, "#1B1D23");
      ctx.globalAlpha = alpha;
      ctx.fillStyle = shade(0, -106, 0, 66, [[0, "#FFFFFF"], [0.36, "#F2F5F9"], [0.56, "#E2E7EF"], [0.72, "#EDF1F6"], [1, "#B9C1CE"]]);
      carBody();
      ctx.fill();
      ctx.save();
      carBody();
      ctx.clip();
      // Shoulder line and the light that rolls off it
      ctx.fillStyle = shade(0, -36, 0, -6, [[0, "rgba(120,133,156,0)"], [0.7, "rgba(120,133,156,0.18)"], [1, "rgba(120,133,156,0)"]]);
      ctx.fillRect(-270, -36, 540, 30);
      ctx.strokeStyle = "rgba(255,255,255,0.95)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-262, -18);
      ctx.bezierCurveTo(-140, -31, 120, -34, 256, -8);
      ctx.stroke();
      box(-124, 55, 248, 14, 0, "#9AA3B2", 0.55);
      ctx.strokeStyle = "rgba(95,106,128,0.28)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-14, -45);
      ctx.bezierCurveTo(-11, -10, -11, 24, -16, 55);
      ctx.moveTo(110, -44);
      ctx.bezierCurveTo(116, -20, 112, 8, 102, 26);
      ctx.moveTo(-128, -44);
      ctx.bezierCurveTo(-132, -20, -126, 0, -116, 18);
      ctx.stroke();
      box(-112, -26, 26, 4, 2, "#A7B0BF");
      box(0, -28, 26, 4, 2, "#A7B0BF");
      ctx.restore();
      // One sweep of glass
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(-186, -44);
      ctx.bezierCurveTo(-140, -76, -98, -94, -36, -95.5);
      ctx.bezierCurveTo(22, -97, 62, -80, 104, -47);
      ctx.bezierCurveTo(70, -44.5, -90, -41.5, -186, -44);
      ctx.closePath();
      ctx.fillStyle = shade(-60, -96, 40, -44, [[0, "#2A3242"], [0.55, "#46536A"], [1, "#7E8DA6"]]);
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = "rgba(255,255,255,0.13)";
      ctx.beginPath();
      ctx.moveTo(-96, -40);
      ctx.lineTo(-44, -100);
      ctx.lineTo(-22, -100);
      ctx.lineTo(-74, -40);
      ctx.closePath();
      ctx.moveTo(-62, -40);
      ctx.lineTo(-10, -100);
      ctx.lineTo(-3, -100);
      ctx.lineTo(-55, -40);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#1D2330";
      ctx.beginPath();
      ctx.moveTo(-20, -100);
      ctx.lineTo(-13, -100);
      ctx.lineTo(-10, -40);
      ctx.lineTo(-18, -40);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = "rgba(255,255,255,0.7)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      // Lights
      ctx.lineCap = "round";
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(214, -23);
      ctx.quadraticCurveTo(244, -15, 257, 0);
      ctx.stroke();
      ctx.strokeStyle = "#BFD8FF";
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.strokeStyle = "#A63446";
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(-262, -12);
      ctx.quadraticCurveTo(-256, -24, -240, -30);
      ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "rgba(108,119,140,0.5)";
      ctx.lineWidth = 1;
      carBody();
      ctx.stroke();
      wheel(-170);
      wheel(170);
      // The car's own network
      const wires = () => {
        ctx.beginPath();
        ctx.moveTo(REAR, BUS_Y);
        ctx.lineTo(206, BUS_Y);
        PARTS.slice(0, 3).forEach((p) => {
          const turn = Math.sign(p.y - BUS_Y) * 12;
          ctx.moveTo(p.x - 12, BUS_Y);
          ctx.quadraticCurveTo(p.x, BUS_Y, p.x, BUS_Y + turn);
          ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
      };
      ctx.globalAlpha = alpha;
      ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(10,102,255,0.16)";
      ctx.lineWidth = 11;
      wires();
      ctx.strokeStyle = COLOR.blue;
      ctx.lineWidth = 3;
      wires();
      const lit = still ? 1 : near;
      PARTS.forEach((p, i) => {
        // Normal messages travel to every part
        for (let k = 0; k < 2; k++) {
          const u = still ? 0.5 : (t * 0.42 + i * 0.27 + k * 0.5) % 1;
          const run = p.x - GUARD_X;
          const total = run + Math.abs(p.y - BUS_Y);
          const s = u * total;
          const x = GUARD_X + Math.min(s, run);
          const y = BUS_Y + Math.sign(p.y - BUS_Y) * Math.max(0, s - run);
          dot(x, y, 5, "#FFFFFF");
          dot(x, y, 3.2, COLOR.blue);
        }
        dot(p.x, p.y, 14, "rgba(10,102,255,0.18)");
        dot(p.x, p.y, 8.5, "#FFFFFF");
        dot(p.x, p.y, 6, COLOR.blue);
        const w = width(p.name, 12, 600) + 18;
        const lx = p.x + p.lx;
        const ly = p.y + p.ly;
        ctx.save();
        ctx.shadowColor = `rgba(20,28,50,${0.16 * lit})`;
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 3;
        box(lx - w / 2, ly - 11.5, w, 23, 11.5, "#FFFFFF", lit);
        ctx.restore();
        write(p.name, lx, ly + 0.5, 12, COLOR.ink, lit, 600, "center");
      });
      // Attacks come in from outside and meet the detector
      for (const s of shots) {
        if (s.age < 0) continue;
        const u = s.age / 0.95;
        if (u < 1) {
          const e = u * u * (3 - 2 * u);
          dot(mix(-335, GUARD_X - 26, e), BUS_Y - Math.sin(Math.PI * e) * 26 * s.spin, 8, COLOR.red, smooth(0, 0.15, u));
        } else {
          const v = (s.age - 0.95) / 0.7;
          if (s.blocked) dot(GUARD_X - 26 - v * 96 - Math.abs(s.spin) * v * 40, BUS_Y - Math.sin(Math.min(1, v * 0.8) * Math.PI) * (60 + s.spin * 50) + v * v * 46, 8 * (1 - v * 0.4), COLOR.red, 1 - smooth(0.45, 1, v));
          else dot(mix(GUARD_X, 206, clamp(v)), BUS_Y, 8, COLOR.red, 1 - smooth(0.8, 1, v));
        }
      }
      const kick = hit;
      if (kick > 0) {
        ctx.globalAlpha = alpha * kick * 0.8;
        ctx.strokeStyle = COLOR.red;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(GUARD_X, BUS_Y, 27 + (1 - kick) * 20, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.save();
      ctx.shadowColor = "rgba(12,16,30,0.35)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 5;
      dot(GUARD_X, BUS_Y, 26, "#FFFFFF");
      ctx.restore();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = shade(0, BUS_Y - 23, 0, BUS_Y + 23, [[0, "#34373F"], [1, "#0B0B0C"]]);
      ctx.beginPath();
      ctx.arc(GUARD_X, BUS_Y, 23, 0, Math.PI * 2);
      ctx.fill();
      write("AI", GUARD_X, BUS_Y + 1, 17, "#FFFFFF", 1, 600, "center");
    };

    /* ---------- 3. the phone ---------- */

    const KEYS = ["ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ", "ㅁㄴㅇㄹㅎㅗㅓㅏㅣ", "ㅋㅌㅊㅍㅠㅜㅡ"];
    const phone = (t: number) => {
      ground(0, 250, 165, 18, 0.16);
      ground(0, 246, 112, 6, 0.32);
      // Buttons, titanium frame, black border, screen
      box(-121.5, -128, 4, 26, 2, "#8F939B");
      box(-121.5, -88, 4, 44, 2, "#8F939B");
      box(-121.5, -34, 4, 44, 2, "#8F939B");
      box(117.5, -76, 4, 66, 2, "#8F939B");
      panel(-119, -244, 238, 488, 44, shade(-119, 0, 119, 0, [[0, "#7C8088"], [0.03, "#E3E4E8"], [0.09, "#A3A7AF"], [0.5, "#BFC2C9"], [0.91, "#A3A7AF"], [0.97, "#E3E4E8"], [1, "#7C8088"]]));
      panel(-115.5, -240.5, 231, 481, 40.5, "#0B0C0F");
      panel(-108, -233, 216, 466, 33, "#FFFFFF");
      write("9:41", -80, -214, 11.5, COLOR.ink, 1, 600, "center");
      box(-32, -224, 64, 18.5, 9.25, "#0B0C0F");
      for (let i = 0; i < 4; i++) box(58 + i * 4.2, -211 - i * 1.8, 2.8, 2.6 + i * 1.8, 1, COLOR.ink);
      rim(78.5, -218, 16, 8.5, 2.6, "rgba(11,11,12,0.45)", 1);
      box(80, -216.5, 11, 5.5, 1.4, COLOR.ink);
      box(95.4, -215.4, 1.4, 3.4, 0.7, "#9A9DA5");
      dot(-80, -178, 14, "#8E7BEF");
      write("J", -80, -177.5, 12.5, "#FFFFFF", 1, 600, "center");
      write("Ji-woo", -59, -177.5, 14, COLOR.ink, 1, 600);
      box(-108, -155, 216, 1, 0, "#E8EBF1");
      box(-96, -142, 116, 32, 16, "#EDF0F5");
      write("내일 뭐 해요?", -82, -125.5, 14, COLOR.ink, 1, 500);
      const loop = still ? 6 : t % 9;
      const out = still ? 1 : 1 - smooth(8.5, 8.9, loop);
      // The draft: a wrong ending that gets found, explained and fixed
      const wrong = "내일 친구을 만나요";
      const typed = still ? wrong.length : Math.floor(clamp((loop - 0.3) / 1.5) * wrong.length);
      const found = smooth(2.1, 2.4, loop) * out;
      const fixed = smooth(5.6, 5.9, loop);
      const sentUp = easeOut((loop - 6.6) / 0.5);
      const w = width(wrong, 15, 600) + 28;
      const x = 96 - w;
      const y = mix(-20, -86, still ? 0 : sentUp);
      if (!still && sentUp > 0) box(x, y - 17, w, 34, 17, COLOR.blue, sentUp * out);
      else box(-96, -39, 192, 38, 19, "#F3F5F9");
      const ink = !still && sentUp > 0.5 ? "#FFFFFF" : COLOR.ink;
      let gx = mix(-80, x + 14, still ? 0 : sentUp);
      [...wrong].slice(0, typed).forEach((g, i) => {
        const gw = width(g, 15, 600);
        if (i === 5) {
          box(gx - 1.5, y - 11, gw + 3, 22, 5, "#FBD3DB", found * (1 - fixed));
          write(g, gx, y + 0.5, 15, found > 0.5 ? COLOR.red : ink, out * (1 - fixed), 600);
          write("를", gx, y + 0.5, 15, sentUp > 0.5 ? "#FFFFFF" : COLOR.blue, out * fixed, 600);
        } else write(g, gx, y + 0.5, 15, ink, out, 600);
        gx += gw;
      });
      if (loop < 2) box(gx + 2, y - 9, 2, 18, 1, COLOR.blue, Math.floor(time * 2.4) % 2 ? 1 : 0.2);
      const card = easeOut((loop - 2.4) / 0.45) * (still ? 1 : 1 - smooth(6.3, 6.6, loop));
      const cy = 13 + (1 - card) * 14;
      ctx.save();
      ctx.shadowColor = `rgba(20,28,50,${0.14 * card})`;
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      box(-96, cy, 192, 86, 16, "#FFFFFF", card);
      ctx.restore();
      box(-84, cy + 11, 58, 27, 8, "#FDE8EC", card);
      write("친구을", -55, cy + 25, 15, COLOR.red, card, 600, "center");
      box(-80, cy + 24, 50, 1.6, 0, COLOR.red, card);
      write("→", -12, cy + 24, 15, COLOR.muted, card, 400, "center");
      box(4, cy + 11, 58, 27, 8, "#E3EDFF", card);
      write("친구를", 33, cy + 25, 15, COLOR.blue, card, 600, "center");
      write("After a vowel, use 를.", -84, cy + 57, 12.5, COLOR.text, card);
      write("(a friend, as the object)", -84, cy + 73, 10.5, COLOR.muted, card);
      // Keyboard
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-108, 104, 216, 129, [0, 0, 33, 33]);
      ctx.clip();
      box(-108, 104, 216, 129, 0, "#DDE1E8");
      const cap = (x: number, y: number, w: number, fill: string) => {
        box(x, y + 1, w, 20.5, 4.5, "#AEB4BF");
        box(x, y, w, 20.5, 4.5, fill);
      };
      KEYS.forEach((row, r) => {
        const keys = [...row];
        const kw = 20.7;
        keys.forEach((k, i) => {
          const kx = (i - (keys.length - 1) / 2) * kw;
          const ky = 111 + r * 26;
          const press = loop > 0.3 && loop < 1.9 && Math.floor(loop * 7) % 26 === (i * 5 + r * 9) % 26;
          cap(kx - 9, ky, 18, press ? "#C7DAFF" : "#FFFFFF");
          write(k, kx, ky + 10.5, 11.5, COLOR.ink, 1, 500, "center");
        });
      });
      cap(-101, 163, 24, "#C3C9D4");
      write("⇧", -89, 173, 12, COLOR.ink, 1, 500, "center");
      cap(77, 163, 24, "#C3C9D4");
      write("⌫", 89, 173.5, 11, COLOR.ink, 1, 500, "center");
      cap(-101, 189, 40, "#C3C9D4");
      write("123", -81, 199.5, 10, COLOR.ink, 1, 500, "center");
      cap(-57, 189, 104, "#FFFFFF");
      cap(51, 189, 50, COLOR.blue);
      write("Check", 76, 199.5, 10, "#FFFFFF", 1, 600, "center");
      box(-36, 223, 72, 3.6, 1.8, "#0B0C0F");
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-108, -233, 216, 466, 33);
      ctx.clip();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = shade(-108, -233, 120, 60, [[0, "rgba(255,255,255,0.3)"], [0.4, "rgba(255,255,255,0.04)"], [0.41, "rgba(255,255,255,0)"], [1, "rgba(255,255,255,0)"]]);
      ctx.fillRect(-108, -233, 216, 466);
      ctx.restore();
    };

    /* ---------- 4. the page ---------- */

    const EN = {
      title: "Why the sky is blue",
      body: ["Sunlight looks white, but it is", "made of many colors. Air spreads", "blue light more than red light,", "so blue reaches our eyes from", "every direction."],
      note: "Figure 1. Light by color",
    };
    const VI = {
      title: "Vì sao bầu trời màu xanh",
      body: ["Ánh nắng trông có màu trắng,", "nhưng thực ra gồm nhiều màu.", "Không khí tán xạ ánh sáng xanh", "nhiều hơn ánh sáng đỏ, nên màu", "xanh đến mắt ta từ mọi hướng."],
      note: "Hình 1. Ánh sáng theo màu",
    };
    const page = (t: number) => {
      ground(0, 226, 210, 20, 0.15);
      ground(0, 220, 158, 6, 0.24);
      // Two more pages behind the first
      [[3.2, "#E9EDF3"], [1.5, "#F4F6FA"]].forEach(([turn, fill]) => {
        ctx.save();
        ctx.rotate(((turn as number) * Math.PI) / 180);
        ctx.shadowColor = "rgba(20,28,50,0.10)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 3;
        panel(-153, -213, 306, 426, 7, fill as string);
        ctx.restore();
      });
      ctx.save();
      ctx.shadowColor = "rgba(20,28,50,0.16)";
      ctx.shadowBlur = 26;
      ctx.shadowOffsetY = 10;
      panel(-155, -215, 310, 430, 7, "#FFFFFF");
      ctx.restore();
      rim(-154.5, -214.5, 309, 429, 6.5, "rgba(30,40,70,0.08)");
      const loop = still ? 3.4 : t % 9;
      const down = still ? 1 : smooth(0.9, 3.6, loop) * (1 - smooth(8.2, 8.8, loop));
      const scan = mix(-215, 215, down);
      const words = (c: typeof EN, a: number) => {
        write(c.title, -126, -172, 22, COLOR.ink, a, 600);
        c.body.forEach((l, i) => write(l, -126, -132 + i * 24, 15.5, COLOR.text, a));
        write(c.note, -126, 184, 12, COLOR.muted, a);
        write("1", 126, 184, 12, COLOR.muted, a, 400, "right");
      };
      const figure = () => {
        panel(-126, 4, 252, 160, 12, shade(0, 4, 0, 164, [[0, "#F7F9FC"], [1, "#EEF2F8"]]));
        for (let i = 0; i < 4; i++) box(-108, 26 + i * 30, 216, 1, 0, "#DFE5EE");
        const bars: Array<[string, string, number]> = [
          ["#9A83FF", "#6E4CF5", 108],
          ["#4C92FF", COLOR.blue, 94],
          ["#4FCBA2", "#22A37C", 60],
          ["#FBCB62", "#EFA823", 40],
          ["#F88D5C", "#E8632B", 28],
          ["#F2607E", COLOR.red, 18],
        ];
        bars.forEach(([top, bottom, h], i) => {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = shade(0, 146 - h, 0, 146, [[0, top], [1, bottom]]);
          ctx.beginPath();
          ctx.roundRect(-101 + i * 35, 146 - h, 24, h, [7, 7, 2, 2]);
          ctx.fill();
        });
      };
      for (const part of [0, 1]) {
        ctx.save();
        ctx.beginPath();
        if (part) ctx.rect(-155, -215, 310, scan + 215);
        else ctx.rect(-155, scan, 310, 215 - scan);
        ctx.clip();
        words(part ? VI : EN, 1);
        ctx.restore();
      }
      figure();
      if (down > 0.001 && down < 0.999) {
        ctx.globalAlpha = alpha;
        const g = ctx.createLinearGradient(0, scan - 46, 0, scan);
        g.addColorStop(0, "rgba(10,102,255,0)");
        g.addColorStop(1, "rgba(10,102,255,0.16)");
        ctx.fillStyle = g;
        ctx.fillRect(-155, Math.max(-215, scan - 46), 310, Math.min(46, scan + 215));
        box(-168, scan - 1.5, 336, 3, 1.5, COLOR.blue);
      }
      const vi = scan > -140;
      ctx.save();
      ctx.shadowColor = "rgba(20,28,50,0.18)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 5;
      box(78, -236, 100, 34, 17, vi ? COLOR.blue : "#FFFFFF");
      ctx.restore();
      write(vi ? "Tiếng Việt" : "English", 128, -218.5, 14, vi ? "#FFFFFF" : COLOR.ink, 1, 600, "center");
    };

    const OBJECTS = [laptop, car, phone, page];

    /* ---------- the camera ---------- */

    interface Camera {
      x: number;
      y: number;
      zoom: number;
      sx: number; // where on the screen that point lands
      sy: number;
    }
    const wide = () => W >= 900;
    // On narrow screens the text sits below the picture, higher up when it needs more room
    const textTop = [0, 0, 0, 0, 0];
    const measureText = () => {
      textRefs.current.forEach((el, i) => {
        if (!el || i === 0) return;
        textTop[i] = Math.min(H * 0.56, H - el.offsetHeight - 14);
        el.style.top = wide() ? "" : `${Math.round(textTop[i])}px`;
      });
    };
    const places = () => (W / H > 0.95 ? WIDE : TALL);
    const cameraFor = (stop: number): Camera => {
      const at = places();
      if (stop === 0) {
        // The whole path fits in the space the introduction leaves free
        const intro = textRefs.current[0];
        const top = intro ? intro.offsetTop + intro.offsetHeight : H * 0.5;
        const room = Math.max(120, H - top);
        const sy = top + room * 0.5;
        return at === TALL
          ? { x: 315, y: 368, zoom: Math.min((W * 0.9) / 1190, (room * 0.92) / 1190), sx: W / 2, sy }
          : { x: 1070, y: 40, zoom: Math.min((W * 0.88) / 2700, 0.56, (room * 0.84) / 610), sx: W / 2, sy: top + room * 0.48 };
      }
      const [x, y] = at[stop - 1];
      const [w, h] = SIZE[stop - 1];
      return wide()
        ? { x, y, zoom: Math.min((W * 0.47) / w, (H * 0.76) / h, 1.5), sx: W * 0.7, sy: H * 0.5 }
        : { x, y, zoom: Math.min((W * 0.88) / w, (textTop[stop] * 0.8) / h), sx: W / 2, sy: textTop[stop] * 0.51 };
    };
    const curve = (i: number) => {
      const at = places();
      const [x1, y1] = at[i];
      const [x2, y2] = at[i + 1];
      const sideways = Math.abs(x2 - x1) > Math.abs(y2 - y1);
      const bend = i % 2 ? -1 : 1;
      return sideways
        ? [x1, y1, x1 + (x2 - x1) * 0.42, y1 + 130 * bend, x2 - (x2 - x1) * 0.42, y2 - 130 * bend, x2, y2]
        : [x1, y1, x1 + 120, y1 + (y2 - y1) * 0.4, x2 + 120, y2 - (y2 - y1) * 0.4, x2, y2];
    };
    const along = (c: number[], t: number): Point => {
      const s = 1 - t;
      const f = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t];
      return [f[0] * c[0] + f[1] * c[2] + f[2] * c[4] + f[3] * c[6], f[0] * c[1] + f[1] * c[3] + f[2] * c[5] + f[3] * c[7]];
    };

    const draw = () => {
      const ratio = canvas.width / W;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);

      const from = Math.min(3, Math.floor(shown));
      const t = still ? (shown - from > 0.5 ? 1 : 0) : smooth(0.2, 0.8, shown - from);
      const a = cameraFor(from);
      const b = cameraFor(from + 1);
      const lift = from === 0 ? 1 : 1 - 0.3 * Math.sin(Math.PI * t); // pull back a little on the way
      const zoom = Math.exp(mix(Math.log(a.zoom), Math.log(b.zoom), t)) * lift;
      const cam = { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), sx: mix(a.sx, b.sx, t), sy: mix(a.sy, b.sy, t) };
      const travelled = from + t; // 0 is the overview, 1 the laptop ... 4 the page
      const overview = 1 - smooth(0, 0.55, travelled);

      ctx.translate(cam.sx, cam.sy);
      ctx.scale(zoom, zoom);
      ctx.translate(-cam.x, -cam.y);

      // The path, blue as far as the story has come
      alpha = 1;
      ctx.lineCap = "round";
      const done = clamp(travelled - 1, 0, 3);
      const born = shown > 0.3 ? 1 : smooth(0.35, 1.9, birth);
      for (let i = 0; i < 3; i++) {
        const c = curve(i);
        const part = clamp(done - i);
        const stroke = (t0: number, t1: number, color: string) => {
          if (t1 <= t0) return;
          ctx.globalAlpha = 1;
          ctx.strokeStyle = color;
          ctx.lineWidth = mix(4.5, 7, overview);
          ctx.beginPath();
          for (let k = 0; k <= 40; k++) {
            const [x, y] = along(c, mix(t0, t1, k / 40));
            if (k) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
          }
          ctx.stroke();
        };
        const drawn = clamp(born * 3 - i);
        stroke(part, Math.max(part, drawn), COLOR.line);
        stroke(0, part, COLOR.blue);
      }
      const spot = (s: number, r: number, k: number) => {
        const i = Math.min(2, Math.floor(s));
        const [x, y] = along(curve(i), s - i);
        dot(x, y, r * 2.3, COLOR.blue, k * 0.14);
        dot(x, y, r * 1.5, "#FFFFFF", k);
        dot(x, y, r, COLOR.blue, k);
      };
      // Keep the line away from the text
      const reading = Math.max(...[1, 2, 3, 4].map((i) => 1 - smooth(0.24, 0.44, Math.abs(shown - i))));
      if (reading > 0) {
        ctx.save();
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.globalCompositeOperation = "destination-out";
        const g = wide() ? ctx.createLinearGradient(W * 0.42, 0, W * 0.5, 0) : ctx.createLinearGradient(0, textTop[Math.max(1, Math.round(shown))] + 6, 0, textTop[Math.max(1, Math.round(shown))] - 40);
        g.addColorStop(0, `rgba(0,0,0,${reading})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      if (overview > 0 && !still && birth > 2.4) {
        const s = ((birth - 2.4) * 0.42) % 3.6;
        spot(Math.min(s, 2.999), 14, overview * smooth(0, 0.12, s) * (1 - smooth(2.9, 3, s)));
      }
      if (done > 0.02 && done < 2.98) spot(done, 13, 1);

      OBJECTS.forEach((object, i) => {
        const [x, y] = places()[i];
        const [w, h] = SIZE[i];
        const px = cam.sx + (x - cam.x) * zoom;
        const py = cam.sy + (y - cam.y) * zoom;
        if (px + w * zoom < 0 || px - w * zoom > W || py + h * zoom < 0 || py - h * zoom > H) return;
        const away = Math.abs(travelled - (i + 1));
        const near = 1 - smooth(0.35, 0.8, away);
        // Neighbours leave the stage while there is something to read
        const seen = Math.max(overview, (1 - smooth(0.6, 0.98, away)) * (away < 0.5 ? 1 : 1 - reading));
        if (seen <= 0.004) return;
        // Entrance: each object settles into place as the line reaches it
        const e = shown > 0.3 || still ? 1 : easeOut((birth - 0.3 - i * 0.32) / 0.85);
        if (e <= 0) return;
        const up = lifted[i] * overview;
        const float = still ? 0 : Math.sin(time * 0.9 + i * 1.7) * 2.2 * near;
        const paint = () => {
          ctx.save();
          ctx.translate(x, y + (1 - e) * 46 - up * 10 + float);
          const size = (0.94 + 0.06 * e) * (1 + up * 0.035);
          ctx.scale(size, size);
          if (i === 1) car(time, near);
          else object(alive[i], near);
          ctx.restore();
        };
        alpha = 1;
        // A calm pool of light behind the object being talked about
        const glow = (1 - overview) * near;
        if (glow > 0.01) {
          const reach = 430;
          const g = ctx.createRadialGradient(x, y, 40, x, y, reach);
          g.addColorStop(0, "rgba(232,239,251,0.95)");
          g.addColorStop(0.55, "rgba(240,245,253,0.55)");
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.save();
          ctx.globalCompositeOperation = "destination-over";
          ctx.globalAlpha = glow;
          ctx.fillStyle = g;
          ctx.fillRect(x - reach, y - reach, reach * 2, reach * 2);
          ctx.restore();
        }
        if (seen * e > 0.996) paint();
        else {
          layerCtx.setTransform(1, 0, 0, 1, 0, 0);
          layerCtx.clearRect(0, 0, layer.width, layer.height);
          layerCtx.setTransform(screen.getTransform());
          ctx = layerCtx;
          paint();
          ctx = screen;
          ctx.save();
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.globalAlpha = seen * e;
          ctx.drawImage(layer, 0, 0);
          ctx.restore();
        }
        if (overview > 0) {
          alpha = 1;
          const size = clamp(15 / zoom, 12, 60);
          write(LABELS[i], x, y + h / 2 + (i === 0 ? 34 : i === 1 ? -12 : 26) + size * 0.9, size, COLOR.ink, overview * e, 500, "center");
        }
      });
      // After the last stop the line leaves the stage and carries on down the page
      const leave = smooth(3.35, 3.98, shown);
      if (leave > 0 && W >= 1024) {
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        const [x, y] = places()[3];
        const sx = cam.sx + (x - cam.x) * zoom;
        const sy = cam.sy + (y + 214 - cam.y) * zoom;
        const gx = pathX(W);
        const low = H - Math.max(26, (H - sy) * 0.42);
        const bend = Math.min(60, (low - sy) * 0.9);
        const turn = H - low;
        ctx.globalAlpha = 1;
        ctx.strokeStyle = COLOR.blue;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, low - bend);
        ctx.quadraticCurveTo(sx, low, sx - bend, low);
        ctx.lineTo(gx + turn, low);
        ctx.quadraticCurveTo(gx, low, gx, H + 2);
        const length = sx - gx + (H - sy);
        ctx.setLineDash([length * 1.05 * leave, length * 3]);
        ctx.globalCompositeOperation = "destination-over";
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalCompositeOperation = "source-over";
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      return travelled;
    };

    /* ---------- scroll and time ---------- */

    const target = () => {
      const rect = section.getBoundingClientRect();
      const top = canvas.getBoundingClientRect().height;
      const offset = window.innerHeight - top; // height of the site header
      return clamp((offset - rect.top) / Math.max(1, rect.height - top)) * 4;
    };
    const layText = () => {
      textRefs.current.forEach((el, i) => {
        if (!el) return;
        const d = shown - i;
        const a = 1 - smooth(0.24, 0.44, Math.abs(d));
        el.style.opacity = a.toFixed(3);
        el.style.transform = still ? "none" : `translateY(${(-d * 46).toFixed(1)}px)`;
        const on = a > 0.5;
        el.style.pointerEvents = on ? "auto" : "none";
        if (el.dataset.on !== String(on)) {
          el.dataset.on = String(on);
          el.querySelectorAll<HTMLElement>("a, button").forEach((link) => (link.tabIndex = on ? 0 : -1));
        }
      });
    };
    const step = (dt: number) => {
      time += dt;
      birth += dt;
      const goal = target();
      const before = shown;
      shown = shown < 0 || still ? goal : goal + (shown - goal) * Math.exp(-14 * dt);
      if (Math.abs(shown - goal) < 0.0005) shown = goal;
      if (before >= 0) roll += (shown - before) * 9;
      for (let i = 0; i < 4; i++) lifted[i] += ((hovered === i ? 1 : 0) - lifted[i]) * (1 - Math.exp(-10 * dt));
      for (let i = 0; i < 4; i++) {
        const close = Math.abs(shown - (i + 1)) < 0.62 || shown < 0.4;
        alive[i] = close ? alive[i] + dt : 0;
      }
      // Attacks on the car
      if (!still && Math.abs(shown - 2) < 0.5) {
        if (time > nextWave) {
          launch(3);
          nextWave = time + 3.4;
        }
      }
      hit = Math.max(0, hit - dt * 2.6);
      shots.forEach((s) => {
        s.age += still ? 9 : dt;
        if (!s.told && s.age > 0.95) {
          s.told = true;
          sent++;
          if (s.blocked) {
            stopped++;
            hit = 1;
          }
          tell.current.onTally(stopped, sent);
        }
      });
      shots = shots.filter((s) => s.age < 1.7);
      measureText();
      layText();
      draw();
    };

    const resize = () => {
      W = canvas.clientWidth || 1;
      H = canvas.clientHeight || 1;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * ratio);
      canvas.height = Math.round(H * ratio);
      layer.width = canvas.width;
      layer.height = canvas.height;
      step(0);
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    document.fonts?.ready.then(() => draw());

    // On the first screen the objects can be picked: hover lifts, click travels there
    const pick = (ev: PointerEvent) => {
      if (shown > 0.35) return -1;
      const rect = canvas.getBoundingClientRect();
      const cam = cameraFor(0);
      const x = (ev.clientX - rect.left - cam.sx) / cam.zoom + cam.x;
      const y = (ev.clientY - rect.top - cam.sy) / cam.zoom + cam.y;
      return places().findIndex(([px, py], i) => Math.abs(x - px) < SIZE[i][0] / 2 && Math.abs(y - py) < SIZE[i][1] / 2 + 30);
    };
    const onMove = (ev: PointerEvent) => {
      hovered = ev.pointerType === "mouse" ? pick(ev) : -1;
      canvas.style.cursor = hovered >= 0 ? "pointer" : "";
    };
    const onLeave = () => {
      hovered = -1;
    };
    const onClick = (ev: MouseEvent) => {
      const i = pick(ev as PointerEvent);
      if (i >= 0) tell.current.onOpen(i + 1);
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("click", onClick);

    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      step(dt);
    };
    // Only run while on screen
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(loop);
    });
    visibility.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
      apiRef.current = null;
    };
  }, [sectionRef, textRefs, apiRef]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      role="img"
      aria-label="A path that connects a laptop with a chat app, a car whose network is protected by an AI, a phone with a Korean study keyboard, and a page being translated into Vietnamese."
    />
  );
}
