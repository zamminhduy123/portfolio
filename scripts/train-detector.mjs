// Trains the small attack detector used by the homepage hero.
// Run: node --experimental-strip-types scripts/train-detector.mjs
import { writeFileSync } from "node:fs";
import { CanBus, Watcher, FEATURES, score, countParameters } from "../src/components/hero/canBus.ts";

const OUT = new URL("../src/components/hero/detector.json", import.meta.url);
const SIZES = [FEATURES, 16, 8, 1];
let s = 12345;
const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;

/** Drives a simulated car and records frames. With a net, the net decides what is remembered. */
function drive(seed, frames, visit, net) {
  const bus = new CanBus(seed);
  const watch = new Watcher();
  const kinds = ["flood", "fuzz", "spoof"];
  let calm = 250;
  // Some cars see text often, others for the first time after a long drive
  let quiet = Math.floor(rnd() ** 2 * 900);
  for (let i = 0; i < frames; i++) {
    if (i > 250 && calm-- <= 0) {
      bus.attack(kinds[Math.floor(rnd() * 3)], 4 + Math.floor(rnd() * 26));
      calm = 40 + Math.floor(rnd() * 160);
    }
    // Now and then somebody sends text over the bus, which is allowed
    let text = [];
    if (quiet-- <= 0) {
      text = Array.from({ length: 1 + Math.floor(rnd() * 48) }, () => Math.floor(rnd() * 256));
      quiet = 8 + Math.floor(rnd() ** 2 * 500);
    }
    const batch = [bus.next(), ...Array.from({ length: Math.ceil(text.length / 8) }, (_, k) => bus.text(text, k))];
    for (const frame of batch) {
      const x = watch.look(frame);
      const p = net ? score(x, net) : 0;
      if (i > 120) visit(x, frame, p);
      if (net ? p < net.threshold || i <= 120 : !frame.attack) watch.accept(frame);
    }
  }
}

const X = [];
const Y = [];
for (let k = 0; k < 160; k++) drive(100 + k * 7919, 1200, (x, f) => { X.push(x); Y.push(f.attack ? 1 : 0); });
console.log("training frames", X.length, "attacks", Y.reduce((a, b) => a + b, 0));

const net = {
  sizes: SIZES,
  threshold: 0.5,
  layers: SIZES.slice(1).map((m, l) => {
    const n = SIZES[l];
    return Array.from({ length: n * m + m }, (_, i) => (i < n * m ? (rnd() * 2 - 1) * Math.sqrt(3 / n) : 0));
  }),
};
const mom = net.layers.map((w) => w.map(() => 0));
const vel = net.layers.map((w) => w.map(() => 0));
const BATCH = 128;
const STEPS = 14000;
for (let step = 1; step <= STEPS; step++) {
  const grad = net.layers.map((w) => new Float64Array(w.length));
  for (let b = 0; b < BATCH; b++) {
    const k = Math.floor(rnd() * X.length);
    const acts = [X[k]];
    net.layers.forEach((w, l) => {
      const n = SIZES[l], m = SIZES[l + 1];
      const out = new Array(m);
      for (let j = 0; j < m; j++) {
        let z = w[n * m + j];
        for (let i = 0; i < n; i++) z += w[j * n + i] * acts[l][i];
        out[j] = l === net.layers.length - 1 ? 1 / (1 + Math.exp(-z)) : Math.tanh(z);
      }
      acts.push(out);
    });
    let delta = [acts.at(-1)[0] - Y[k]];
    for (let l = net.layers.length - 1; l >= 0; l--) {
      const n = SIZES[l], m = SIZES[l + 1], a = acts[l], w = net.layers[l], g = grad[l];
      const back = new Array(n).fill(0);
      for (let j = 0; j < m; j++) {
        for (let i = 0; i < n; i++) {
          g[j * n + i] += delta[j] * a[i];
          back[i] += delta[j] * w[j * n + i];
        }
        g[n * m + j] += delta[j];
      }
      delta = back.map((v, i) => v * (1 - a[i] * a[i]));
    }
  }
  const lr = 0.004 * (1 - step / STEPS) + 1e-5;
  net.layers.forEach((w, l) => {
    for (let i = 0; i < w.length; i++) {
      const g = grad[l][i] / BATCH + 1e-5 * w[i];
      mom[l][i] = 0.9 * mom[l][i] + 0.1 * g;
      vel[l][i] = 0.999 * vel[l][i] + 0.001 * g * g;
      w[i] -= (lr * (mom[l][i] / (1 - 0.9 ** step))) / (Math.sqrt(vel[l][i] / (1 - 0.999 ** step)) + 1e-8);
    }
  });
}
net.layers = net.layers.map((w) => w.map((v) => +v.toFixed(4)));

// Test on cars it has never seen, with the net deciding what gets through
const tally = { normal: [0, 0], own: [0, 0], flood: [0, 0], fuzz: [0, 0], spoof: [0, 0] };
for (let k = 0; k < 80; k++)
  drive(900001 + k * 104729, 1500, (_, f, p) => {
    const row = tally[f.attack ?? (f.own ? "own" : "normal")];
    row[0]++;
    if (p >= net.threshold) row[1]++;
  }, net);
const pct = ([n, hit]) => `${hit} of ${n} flagged (${((100 * hit) / n).toFixed(2)}%)`;
console.log("parameters", countParameters(net));
for (const [name, row] of Object.entries(tally)) console.log(name.padEnd(7), pct(row));
writeFileSync(OUT, JSON.stringify(net));
