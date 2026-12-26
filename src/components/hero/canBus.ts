/**
 * A small simulated car network (CAN bus) and the neural network that watches it.
 *
 * The traffic is simulated: every message ID has its own rhythm and its own way of
 * changing, like the signals in a real car. The detector is a real, very small neural
 * network. It is trained by scripts/train-detector.mjs and runs here, in the browser.
 */

export type Attack = "flood" | "fuzz" | "spoof";

export interface Frame {
  id: number;
  data: number[];
  /** Time on the bus, in milliseconds. */
  time: number;
  /** What really happened. The detector never sees this. */
  attack: Attack | null;
  own: boolean;
}

export interface Weights {
  sizes: number[];
  threshold: number;
  /** One flat list per layer: weights row by row, then biases. */
  layers: number[][];
}

type ByteKind = "fixed" | "counter" | "sensor" | "checksum";
interface Signal {
  id: number;
  period: number;
  bytes: ByteKind[];
}

const pattern = (text: string): ByteKind[] =>
  [...text].map((c) => (c === "c" ? "counter" : c === "s" ? "sensor" : c === "k" ? "checksum" : "fixed"));

// f = fixed, c = counter, s = sensor value, k = checksum
const SIGNALS: Signal[] = [
  { id: 0x130, period: 10, bytes: pattern("sfsffffk") },
  { id: 0x153, period: 10, bytes: pattern("ffsfffck") },
  { id: 0x18f, period: 10, bytes: pattern("ffsffsff") },
  { id: 0x1f1, period: 20, bytes: pattern("ffffsffk") },
  { id: 0x260, period: 10, bytes: pattern("sssfffck") },
  { id: 0x2a0, period: 10, bytes: pattern("ffsffsfk") },
  { id: 0x316, period: 10, bytes: pattern("ffssffff") },
  { id: 0x329, period: 10, bytes: pattern("csffffsf") },
  { id: 0x350, period: 20, bytes: pattern("fssffffk") },
  { id: 0x370, period: 20, bytes: pattern("ffffffff") },
  { id: 0x43f, period: 20, bytes: pattern("fsffsfff") },
  { id: 0x440, period: 20, bytes: pattern("fffsffff") },
  { id: 0x4b0, period: 20, bytes: pattern("sfsfsfsf") },
  { id: 0x545, period: 50, bytes: pattern("sffffsff") },
  { id: 0x5a0, period: 100, bytes: pattern("fffffffs") },
];

/** Messages that carry text use this ID. */
export const TEXT_ID = 0x5f0;

const SPOOFED = [0x316, 0x43f];
const ATTACK_PERIOD: Record<Attack, number> = { flood: 0.3, fuzz: 0.5, spoof: 1 };

export class CanBus {
  time = 0;
  private rnd: () => number;
  private state: Array<{ next: number; data: number[]; speed: number[] }>;
  private queue: Frame[] = [];

  constructor(seed: number) {
    let s = (Math.floor(seed) % 2147483646) + 1;
    this.rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
    this.state = SIGNALS.map((signal) => ({
      next: this.rnd() * signal.period,
      data: signal.bytes.map(() => Math.floor(this.rnd() * 256)),
      speed: signal.bytes.map(() => 0),
    }));
  }

  /** Puts a burst of hostile frames on the bus. */
  attack(kind: Attack, count: number) {
    const spoofed = SPOOFED[Math.floor(this.rnd() * SPOOFED.length)];
    const forged = Array.from({ length: 8 }, () => Math.floor(this.rnd() * 256));
    let time = Math.max(this.time, this.queue.length ? this.queue[this.queue.length - 1].time : 0);
    for (let i = 0; i < count; i++) {
      time += ATTACK_PERIOD[kind] * (0.8 + this.rnd() * 0.4);
      const id = kind === "flood" ? 0 : kind === "spoof" ? spoofed : Math.floor(this.rnd() * 0x800);
      const data = kind === "flood" ? Array(8).fill(0) : kind === "spoof" ? [...forged] : Array.from({ length: 8 }, () => Math.floor(this.rnd() * 256));
      this.queue.push({ id, data, time, attack: kind, own: false });
    }
  }

  /** Sends text over the bus, eight bytes at a time. */
  text(bytes: number[], i: number): Frame {
    this.time += 0.25;
    const data = bytes.slice(i * 8, i * 8 + 8);
    return { id: TEXT_ID, data, time: this.time, attack: null, own: true };
  }

  next(): Frame {
    let k = 0;
    this.state.forEach((s, i) => {
      if (s.next < this.state[k].next) k = i;
    });
    if (this.queue.length && this.queue[0].time <= this.state[k].next) {
      const frame = this.queue.shift()!;
      this.time = Math.max(this.time, frame.time);
      return { ...frame, time: this.time };
    }
    const signal = SIGNALS[k];
    const s = this.state[k];
    this.time = Math.max(this.time, s.next);
    s.next += signal.period * (0.94 + this.rnd() * 0.12);
    let sum = 0;
    signal.bytes.forEach((kind, i) => {
      if (kind === "counter") s.data[i] = (s.data[i] + 1) & 15;
      if (kind === "sensor") {
        s.speed[i] = s.speed[i] * 0.8 + (this.rnd() - 0.5) * 3;
        s.data[i] = Math.min(250, Math.max(4, Math.round(s.data[i] + s.speed[i])));
      }
      if (kind === "checksum") s.data[i] = sum & 255;
      sum += s.data[i];
    });
    return { id: signal.id, data: [...s.data], time: this.time, attack: null, own: false };
  }
}

export const FEATURES = 16;

/** Turns each frame into numbers, using only frames that were let through before it. */
export class Watcher {
  private seen = new Map<number, { time: number; gap: number; data: number[] }>();
  private recent: number[] = [];

  look(frame: Frame): number[] {
    const last = this.seen.get(frame.id);
    const gap = last ? Math.max(0.05, frame.time - last.time) : 200;
    const usual = last?.gap ?? 200;
    let changed = 0;
    frame.data.forEach((byte, i) => {
      let x = byte ^ (last?.data[i] ?? 255);
      while (x) {
        changed += x & 1;
        x >>= 1;
      }
    });
    while (this.recent.length && frame.time - this.recent[0] > 5) this.recent.shift();
    const x: number[] = [];
    for (let bit = 10; bit >= 0; bit--) x.push((frame.id >> bit) & 1);
    x.push(Math.log10(gap) / 2);
    x.push(Math.max(-2, Math.min(2, Math.log10(gap / usual))));
    x.push(changed / (frame.data.length * 8));
    x.push(this.recent.length / 10);
    x.push(last ? 1 : 0);
    return x;
  }

  /** Remember a frame that was let through. */
  accept(frame: Frame) {
    const last = this.seen.get(frame.id);
    const gap = last ? Math.max(0.05, frame.time - last.time) : 200;
    this.seen.set(frame.id, { time: frame.time, gap: last ? last.gap * 0.8 + gap * 0.2 : gap, data: frame.data });
    this.recent.push(frame.time);
  }
}

/** Runs the neural network. Returns the probability that a frame is an attack. */
export function score(x: number[], net: Weights): number {
  let a = x;
  net.layers.forEach((w, l) => {
    const n = net.sizes[l];
    const m = net.sizes[l + 1];
    const out = new Array<number>(m);
    for (let j = 0; j < m; j++) {
      let z = w[n * m + j];
      for (let i = 0; i < n; i++) z += w[j * n + i] * a[i];
      out[j] = l === net.layers.length - 1 ? 1 / (1 + Math.exp(-z)) : Math.tanh(z);
    }
    a = out;
  });
  return a[0];
}

export const countParameters = (net: Weights) => net.layers.reduce((n, w) => n + w.length, 0);
