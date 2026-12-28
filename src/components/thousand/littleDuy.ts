import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { clamp, mix, pop, smooth } from "./creatures";

/* -------------------------------------------------------------------------- */
/*  Little Duy: a small clay figure who changes hats. Everything is built     */
/*  from simple shapes, there is no model file. The head is a ball of         */
/*  radius 1 around the origin and the feet stand at FLOOR.                   */
/* -------------------------------------------------------------------------- */

const FLOOR = -2.24;
/** In the order of the story, one per scene. */
const HATS = ["captain", "beret", "wizard", "helmet", "graduate"] as const;
type HatName = (typeof HATS)[number];
/** The scene of the first hat, and the last scene, where he wears them all. */
const FIRST = 2;
const LAST = FIRST + HATS.length;
/** The pile in the last scene, from the head up: hat, height, size. */
const PILE: Array<[HatName, number, number]> = [["helmet", 0, 1], ["captain", 0.92, 0.9], ["beret", 1.52, 0.8], ["graduate", 2.05, 0.7], ["wizard", 2.44, 0.6]];

const clay = (color: string, more: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.52, clearcoat: 0.25, clearcoatRoughness: 0.45, ...more });
const gold = () => clay("#F5B02E", { metalness: 0.35, roughness: 0.35 });

function solid(geometry: THREE.BufferGeometry, material: THREE.Material) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** Turns a profile around the upright axis. Points go from the bottom up. */
function turned(points: Array<[number, number]>, material: THREE.Material, soft = true) {
  const p = points.map(([x, y]) => new THREE.Vector2(x, y));
  return solid(new THREE.LatheGeometry(soft ? new THREE.SplineCurve(p).getPoints(40) : p, 72), material);
}

/** Moves every point of a shape. */
function bend(mesh: THREE.Mesh, move: (x: number, y: number, z: number) => [number, number, number]) {
  const p = mesh.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...move(p.getX(i), p.getY(i), p.getZ(i)));
  mesh.geometry.computeVertexNormals();
  return mesh;
}

function star(radius: number, depth: number, points = 5, inner = 0.45, material: THREE.Material = gold()) {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? radius * inner : radius;
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    if (i) shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return solid(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: radius * 0.09, bevelThickness: depth * 0.6, bevelSegments: 3 }), material);
}

/** The peak at the front of a hat: a thin curved sheet with a round edge. */
function peak(radius: number, reach: number, half: number, drop: number, material: THREE.Material) {
  const across = 49;
  const deep = 11;
  const position: number[] = [];
  const index: number[] = [];
  for (const side of [1, -1]) {
    for (let j = 0; j < deep; j++) {
      for (let i = 0; i < across; i++) {
        const a = (i / (across - 1) - 0.5) * 2 * half;
        const v = j / (deep - 1);
        const w = Math.max(0, Math.cos(((a / half) * Math.PI) / 2)) ** 0.6;
        const r = radius + reach * v * w;
        position.push(Math.sin(a) * r, -drop * v * v * w + side * 0.035 * Math.sqrt(1 - v ** 6), Math.cos(a) * r);
      }
    }
  }
  const under = across * deep;
  for (let j = 0; j < deep - 1; j++) {
    for (let i = 0; i < across - 1; i++) {
      const q = j * across + i;
      index.push(q, q + across, q + 1, q + 1, q + across, q + across + 1);
      index.push(under + q, under + q + 1, under + q + across, under + q + 1, under + q + across + 1, under + q + across);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return solid(geometry, material);
}

/* ---------- the hats: each one stands on the origin and fits a head of 1.05 ---------- */

function makeHat(name: HatName) {
  const hat = new THREE.Group();
  if (name === "captain") {
    hat.add(turned([[1.07, -0.02], [1.1, 0], [1.1, 0.3], [1.07, 0.33]], clay("#18213A", { roughness: 0.45 }), false));
    hat.add(turned([[1.06, 0.28], [1.2, 0.36], [1.4, 0.52], [1.43, 0.63], [1.3, 0.72], [0.9, 0.74], [0.45, 0.72], [0.001, 0.71]], clay("#FBFBFD", { roughness: 0.6 })));
    const visor = peak(1.06, 0.5, 1.15, 0.2, clay("#0C1120", { roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.1 }));
    visor.position.y = 0.03;
    const cord = solid(new THREE.TorusGeometry(1.115, 0.035, 10, 60, 2.2), gold());
    cord.rotation.set(Math.PI / 2, 0, Math.PI / 2 - 1.1);
    cord.position.y = 0.08;
    const badge = star(0.17, 0.04);
    badge.position.set(0, 0.36, 1.2);
    badge.rotation.x = 0.3;
    hat.add(visor, cord, badge);
  }
  if (name === "beret") {
    const felt = clay("#E0354F", { roughness: 0.85, clearcoat: 0, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color("#ff9aa8") });
    const top = turned([[1.05, 0], [1.16, 0.08], [1.36, 0.24], [1.36, 0.42], [1.12, 0.6], [0.7, 0.7], [0.3, 0.73], [0.001, 0.73]], felt);
    bend(top, (x, y, z) => {
      const up = smooth(0.02, 0.4, y);
      return [x + 0.24 * up, y * (1 - 0.42 * smooth(0, 1.5, x)) - 0.12 * smooth(0.8, 1.6, x) * up + 0.1 * smooth(0, 1.3, -x) * up, z - 0.06 * up];
    });
    const stem = solid(new THREE.CapsuleGeometry(0.045, 0.16, 6, 12), felt);
    stem.position.set(0.2, 0.74, -0.05);
    stem.rotation.z = -0.3;
    const edge = solid(new THREE.TorusGeometry(1.055, 0.06, 12, 72), clay("#C42843", { roughness: 0.8 }));
    edge.rotation.x = Math.PI / 2;
    hat.add(top, stem, edge);
  }
  if (name === "wizard") {
    const cloth = clay("#5B41DB", { roughness: 0.8, clearcoat: 0, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color("#b9a8ff") });
    const lean = (y: number) => Math.max(0, y - 0.7) ** 2;
    const cone = turned([[1.06, 0], [0.98, 0.25], [0.78, 0.75], [0.54, 1.3], [0.33, 1.8], [0.16, 2.15], [0.05, 2.32], [0.001, 2.34]], cloth);
    bend(cone, (x, y, z) => [x + 0.28 * lean(y), y - 0.16 * lean(y), z]);
    const brim = turned([[0.98, -0.12], [1.06, -0.12], [1.3, -0.06], [1.7, -0.07], [1.76, -0.03], [1.72, 0.01], [1.6, 0.03], [1.3, 0.06], [0.98, 0.07]], cloth);
    bend(brim, (x, y, z) => [x, y + (Math.hypot(x, z) - 1) * 0.12 * Math.cos(Math.atan2(x, z) * 2 + 2.9), z]);
    hat.add(cone, brim, turned([[1.09, 0], [1.1, 0.07], [1.045, 0.3], [0.9, 0.31]], gold(), false));
    for (const [a, y, size, r] of [[-0.3, 0.74, 0.17, 0.81], [0.42, 0.6, 0.11, 0.87], [0.2, 1.12, 0.12, 0.65]]) {
      const s = star(size, 0.02, 4, 0.4);
      s.position.set(Math.sin(a) * r + 0.28 * lean(y), y - 0.16 * lean(y), Math.cos(a) * r);
      s.rotation.set(-0.4, a, 0, "YXZ");
      hat.add(s);
    }
  }
  if (name === "helmet") {
    const shell = clay("#FFBE0A", { roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.2 });
    const dome = solid(new THREE.SphereGeometry(1.14, 72, 32, 0, Math.PI * 2, 0, Math.PI / 2), shell);
    dome.scale.set(1, 0.9, 1.06);
    hat.add(dome);
    for (const [x, w] of [[-0.42, 0.055], [0, 0.1], [0.42, 0.055]]) {
      const ridge = solid(new THREE.TorusGeometry(Math.sqrt(1.14 ** 2 - x * x), w, 12, 60, Math.PI * 0.9).rotateZ(Math.PI * 0.05), shell);
      ridge.rotation.y = Math.PI / 2;
      ridge.scale.set(1.06, 0.9, 1);
      ridge.position.x = x;
      hat.add(ridge);
    }
    const visor = peak(1.2, 0.42, 1.25, 0.1, shell);
    visor.position.y = -0.02;
    hat.add(turned([[1.1, -0.04], [1.28, -0.07], [1.31, -0.05], [1.3, -0.02], [1.2, 0.03], [1.1, 0.05]], shell), visor);
  }
  if (name === "graduate") {
    const cloth = clay("#1B1F2B", { roughness: 0.7, clearcoat: 0.1 });
    const board = solid(new RoundedBoxGeometry(2.25, 0.085, 2.25, 4, 0.04), cloth);
    board.position.y = 0.5;
    board.rotation.y = Math.PI / 4;
    const button = solid(new THREE.SphereGeometry(0.075, 20, 12), gold());
    button.scale.y = 0.6;
    button.position.y = 0.56;
    const thread = new THREE.CatmullRomCurve3(
      [[0, 0.565, 0], [0.55, 0.56, 0.35], [0.98, 0.555, 0.6], [1.06, 0.5, 0.65], [1.075, 0.25, 0.66], [1.075, 0.02, 0.66]].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      false,
      "catmullrom",
      0.3,
    );
    const tassel = solid(new THREE.CylinderGeometry(0.045, 0.09, 0.3, 16), gold());
    tassel.position.set(1.075, -0.1, 0.66);
    hat.add(turned([[1.07, -0.02], [1.1, 0], [1.06, 0.46], [0.001, 0.46]], cloth, false), board, button, solid(new THREE.TubeGeometry(thread, 60, 0.026, 8), gold()), tassel);
  }
  // Hats fly, so their inside has to be there too
  hat.traverse((o) => {
    const material = (o as THREE.Mesh).material as THREE.Material | undefined;
    if (!material) return;
    material.side = THREE.DoubleSide;
    material.shadowSide = THREE.FrontSide;
  });
  // How it sits: a little back on the head
  const seat = new THREE.Group();
  hat.position.set(0, { captain: 0.44, beret: 0.44, wizard: 0.5, helmet: 0.36, graduate: 0.44 }[name], -0.06);
  hat.rotation.x = -0.17;
  hat.scale.setScalar(name === "helmet" ? 1 : 0.96);
  seat.add(hat);
  return seat;
}

/* ---------- Duy ---------- */

const SKIN = "#F2C3A0";

/** The face is painted once and projected onto the head from the front. */
function paintFace() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1536;
  const c = canvas.getContext("2d")!;
  c.fillStyle = SKIN;
  c.fillRect(0, 0, 1536, 1536);
  c.translate(768, 768);
  c.scale(768, -768);
  c.lineCap = "round";
  for (const s of [-1, 1]) {
    const blush = c.createRadialGradient(s * 0.52, -0.3, 0, s * 0.52, -0.3, 0.2);
    blush.addColorStop(0, "rgba(240,110,95,0.5)");
    blush.addColorStop(1, "rgba(240,110,95,0)");
    c.fillStyle = blush;
    c.fillRect(-1, -1, 2, 2);
    c.strokeStyle = "#2A211F";
    c.lineWidth = 0.05;
    c.beginPath();
    c.moveTo(s * 0.23, 0.13);
    c.quadraticCurveTo(s * 0.37, 0.2, s * 0.5, 0.11);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(-0.27, -0.33);
  c.quadraticCurveTo(0, -0.41, 0.27, -0.33);
  c.bezierCurveTo(0.22, -0.62, -0.22, -0.62, -0.27, -0.33);
  c.closePath();
  c.fillStyle = "#5B1F22";
  c.fill();
  c.clip();
  c.fillStyle = "#FFFFFF";
  c.beginPath();
  c.moveTo(-0.3, -0.3);
  c.lineTo(0.3, -0.3);
  c.quadraticCurveTo(0, -0.52, -0.3, -0.38);
  c.fill();
  c.fillStyle = "#E8706B";
  c.beginPath();
  c.ellipse(0, -0.6, 0.15, 0.08, 0, 0, Math.PI * 2);
  c.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Black hair, parted a little to one side. Under a hat it lies flat. */
function makeHair(underHat: boolean) {
  const hair = solid(new THREE.SphereGeometry(1, 220, 150), clay("#1D191B", { roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 }));
  return bend(hair, (x, y, z) => {
    const d = x + 0.1;
    const side = Math.abs(d);
    const front = 0.62 - 0.62 * Math.min(1, side / 0.8) ** 0.62 - 0.12 * smooth(0.55, 0.95, side);
    const facing = smooth(-0.12, 0.2, z);
    const line = mix(-0.42, front, facing) + 0.035 * Math.sin(side * 15 + 0.6) * facing;
    const strands = Math.sin(Math.atan2(d, Math.max(0.05, 1.1 - y)) * 17) * 0.012 * smooth(0.05, 0.25, y - line);
    const parting = -0.05 * Math.exp(-((d / 0.05) ** 2)) * smooth(-0.1, 0.3, z) * smooth(0.4, 0.7, y);
    let r = 0.9 + smooth(-0.05, 0.09, y - line) * (0.21 + strands + parting + 0.03 * smooth(0.3, 0.9, y));
    if (underHat) r = mix(r, 0.95, smooth(0.44, 0.6, y - 0.17 * z));
    return [x * r, y * r, z * r];
  });
}

/** Arm angles: shoulder forward and out, elbow forward and out. */
type Arm = [number, number, number, number];
const REST: Arm = [0, 0.34, -0.25, -0.1];
const HIP: Arm = [0.15, 0.85, 0, -1.3];
/** Left and right on the screen, one pair per hat and one for the last scene. */
const POSES: Array<[Arm, Arm]> = [
  [HIP, [-0.35, 1.9, 0, 0.05]], // points the way
  [REST, [-0.35, 0.95, 0, 1.3]], // holds up a brush
  [[-0.2, 1.1, 0, 0.7], [-0.3, 1.35, 0, 0.8]], // casts a spell
  [HIP, [-0.35, 0.95, 0, 1.25]], // wrench ready
  [[-1.05, 0.1, -0.55, -0.5], [-1.05, 0.1, -0.55, -0.5]], // reads a paper
  [[-0.15, 2.1, 0, 0.35], [-0.15, 2.1, 0, 0.35]], // ta-da
];

function makeDuy() {
  const figure = new THREE.Group();
  const head = new THREE.Group();
  const skin = clay(SKIN, { roughness: 0.6, clearcoat: 0.1 });
  figure.add(head);

  const face = solid(new THREE.SphereGeometry(1, 96, 72), clay("#ffffff", { map: paintFace(), roughness: 0.85, clearcoat: 0 }));
  const p = face.geometry.attributes.position;
  const uv = face.geometry.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * 0.5 + 0.5, p.getY(i) * 0.5 + 0.5);
  bend(face, (x, y, z) => [x * (y < 0 ? 1 + 0.05 * Math.sin(-y * Math.PI) : 1), y * 0.96, z * 0.96]);
  const nose = solid(new THREE.SphereGeometry(0.085, 24, 16), skin);
  nose.scale.set(1, 0.8, 0.8);
  nose.position.set(0, -0.2, 0.96);
  head.add(face, nose);

  const eyes = [-1, 1].map((s) => {
    const eye = solid(new THREE.SphereGeometry(0.1, 24, 18), clay("#1C1718", { roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }));
    eye.scale.set(0.95, 1.2, 0.45);
    eye.position.set(s * 0.36, -0.08, 0.885);
    eye.rotation.y = s * 0.38;
    const ear = solid(new THREE.SphereGeometry(0.2, 24, 18), skin);
    ear.scale.set(0.55, 1, 0.75);
    ear.position.set(s * 1.02, -0.16, 0.05);
    head.add(eye, ear);
    return eye;
  });
  const hoop = solid(new THREE.TorusGeometry(0.095, 0.024, 12, 32), new THREE.MeshStandardMaterial({ color: "#E9EDF3", metalness: 1, roughness: 0.15 }));
  hoop.position.set(1.07, -0.41, 0.1);
  hoop.rotation.y = 0.75;
  const freeHair = makeHair(false);
  const flatHair = makeHair(true);
  head.add(hoop, freeHair, flatHair);

  // Hoodie
  const blue = clay("#0558F0", { roughness: 0.8, clearcoat: 0 });
  const white = clay("#FFFFFF");
  const body = new THREE.Group();
  body.position.y = -1.62;
  figure.add(body);
  body.add(turned([[0.001, -0.62], [0.55, -0.62], [0.7, -0.56], [0.76, -0.4], [0.74, 0], [0.62, 0.4], [0.42, 0.66], [0.001, 0.72]], blue));
  const hood = solid(new THREE.TorusGeometry(0.52, 0.17, 20, 60), blue);
  hood.rotation.x = Math.PI / 2 + 0.16;
  hood.position.y = 0.6;
  hood.scale.set(1.1, 1, 1);
  const pocket = solid(new RoundedBoxGeometry(0.72, 0.3, 0.1, 4, 0.05), blue);
  pocket.position.set(0, -0.28, 0.735);
  body.add(hood, pocket);
  const arms = [-1, 1].map((s) => {
    const string = solid(new THREE.CapsuleGeometry(0.025, 0.26, 4, 10), white);
    string.position.set(s * 0.14, 0.24, 0.7);
    string.rotation.x = -0.28;
    const shoulder = new THREE.Group();
    shoulder.position.set(s * 0.58, 0.34, 0.06);
    const upper = solid(new THREE.CapsuleGeometry(0.19, 0.3, 8, 22), blue);
    upper.position.y = -0.17;
    const elbow = new THREE.Group();
    elbow.position.y = -0.36;
    const lower = solid(new THREE.CapsuleGeometry(0.18, 0.2, 8, 22), blue);
    lower.position.y = -0.12;
    const hand = solid(new THREE.SphereGeometry(0.165, 24, 18), skin);
    hand.position.y = -0.4;
    elbow.add(lower, hand);
    shoulder.add(upper, elbow);
    body.add(string, shoulder);
    return { s, shoulder, elbow, hand };
  });

  // What he holds, one thing per hat. The captain points instead.
  const props: Array<THREE.Group | null> = [null, new THREE.Group(), new THREE.Group(), new THREE.Group(), new THREE.Group(), null];
  const wood = clay("#D9A066", { roughness: 0.6 });
  const red = clay("#E0354F", { roughness: 0.7 });
  const steel = clay("#C3CAD6", { metalness: 0.7, roughness: 0.3 });
  const brush = props[1]!;
  const handle = solid(new THREE.CapsuleGeometry(0.04, 0.75, 6, 12), wood);
  handle.position.y = 0.2;
  const ring = solid(new THREE.CylinderGeometry(0.06, 0.05, 0.14, 16), steel);
  ring.position.y = 0.62;
  brush.add(handle, ring, turned([[0.001, 0.66], [0.06, 0.68], [0.09, 0.8], [0.05, 0.94], [0.001, 1.02]], blue));
  const wand = props[2]!;
  const stick = solid(new THREE.CapsuleGeometry(0.035, 0.7, 6, 12), clay("#2A2438"));
  stick.position.y = 0.2;
  const tip = star(0.2, 0.05);
  tip.position.set(0, 0.76, -0.02);
  wand.add(stick, tip);
  const wrench = props[3]!;
  const shaft = solid(new RoundedBoxGeometry(0.13, 0.75, 0.07, 3, 0.03), steel);
  shaft.position.y = 0.2;
  const jaw = solid(new THREE.TorusGeometry(0.15, 0.06, 12, 40, Math.PI * 1.5).rotateZ(-Math.PI * 1.25 + Math.PI), steel);
  jaw.position.y = 0.72;
  wrench.add(shaft, jaw);
  [brush, wand, wrench].forEach((g) => {
    g.position.set(0, -0.4, 0.06);
    arms[1].elbow.add(g);
  });
  const paper = props[4]!;
  paper.position.set(0, 0.2, 1.02);
  paper.rotation.x = -0.55;
  for (const s of [-1, 1]) {
    const cover = solid(new RoundedBoxGeometry(0.52, 0.66, 0.05, 3, 0.02), red);
    cover.position.set(s * 0.25, 0, 0);
    cover.rotation.y = s * -0.22;
    const page = solid(new RoundedBoxGeometry(0.47, 0.6, 0.05, 3, 0.02), white);
    page.position.set(s * 0.245, 0.01, -0.035);
    page.rotation.y = s * -0.22;
    paper.add(cover, page);
  }
  body.add(paper);

  return { figure, head, body, eyes, arms, props, freeHair, flatHair };
}

export interface LittleDuy {
  resize: (width: number, height: number, ratio: number) => void;
  /** `at` is the scroll position in scenes, `look` where the visitor is, -1 to 1. */
  render: (at: number, time: number, look: [number, number]) => void;
  dispose: () => void;
}

/** Throws when the browser has no WebGL. */
export function createLittleDuy(canvas: HTMLCanvasElement): LittleDuy {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.setClearColor("#ffffff", 0);

  const scene = new THREE.Scene();
  const generator = new THREE.PMREMGenerator(renderer);
  scene.environment = generator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.7;
  generator.dispose();
  scene.add(new THREE.HemisphereLight("#ffffff", "#ffe9dc", 0.75));
  const sun = new THREE.DirectionalLight("#fff4ea", 1.55);
  sun.position.set(-3, 9, 6.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 5;
  sun.shadow.blurSamples = 10;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 6, bottom: -5 });
  scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.09 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR - 0.01;
  floor.receiveShadow = true;
  scene.add(floor);

  const duy = makeDuy();
  scene.add(duy.figure);
  const hats = HATS.map((name) => {
    const hat = makeHat(name);
    hat.matrixAutoUpdate = false;
    scene.add(hat);
    return hat;
  });
  const camera = new THREE.PerspectiveCamera(16, 1, 1, 120);

  const move = new THREE.Matrix4();
  const spin = new THREE.Matrix4();
  const place = (hat: THREE.Object3D, x: number, y: number, z: number, turn: THREE.Matrix4) => {
    hat.visible = true;
    hat.matrix.makeTranslation(x, y, z).multiply(duy.head.matrixWorld).multiply(turn);
    hat.matrixWorldNeedsUpdate = true;
  };

  const render: LittleDuy["render"] = (at, time, look) => {
    const enter = clamp((at - 1.6) / 0.24);
    if (enter <= 0) {
      renderer.clear();
      return;
    }
    const all = smooth(LAST - 0.62, LAST - 0.1, at);

    // When each hat lands, and the little squash it gives
    const start = (i: number) => (i ? FIRST + i - 0.52 : FIRST - 0.24);
    const fall = (i: number) => clamp((at - start(i)) / (i ? 0.3 : 0.2));
    const drop = (j: number) => clamp((at - (LAST - 0.5 + j * 0.065)) / 0.17);
    const bump = (from: number, width: number) => Math.sin(Math.PI * clamp((at - from) / width));
    let press = 0;
    HATS.forEach((_, i) => (press += 0.07 * bump(start(i) + (i ? 0.3 : 0.2) - 0.02, 0.13)));
    PILE.forEach((_, j) => (press += 0.035 * bump(LAST - 0.35 + j * 0.065, 0.08)));
    const tall = 1 - press;
    const size = pop(enter);
    duy.figure.scale.set(size * (1 + press * 0.6), size * tall, size * (1 + press * 0.6));
    duy.figure.position.y = FLOOR * (1 - size * tall);
    duy.figure.rotation.y = look[0] * 0.2 + Math.sin(time * 0.6) * 0.06;
    duy.head.rotation.set(look[1] * 0.16 + Math.sin(time * 1.1) * 0.015, look[0] * 0.34, Math.sin(time * 0.8) * 0.03 * (1 - all * 0.6));
    duy.body.scale.y = 1 + Math.sin(time * 1.9) * 0.008;

    const beat = time % 4.3;
    const open = beat < 0.16 ? Math.max(0.08, Math.abs(beat / 0.08 - 1)) : 1;
    duy.eyes.forEach((eye) => (eye.scale.y = 1.2 * open));

    // Arms glide from one pose to the next, and each thing pops up in its hand
    const pose = clamp(at - FIRST, -1, POSES.length - 1);
    const from = Math.floor(pose);
    const between = smooth(0.3, 0.72, pose - from);
    const wave = Math.sin(time * 2.2) * 0.05;
    let grip = 0; // which way his right forearm points
    duy.arms.forEach(({ s, shoulder, elbow }, side) => {
      const a = from < 0 ? REST : POSES[from][side];
      const b = POSES[Math.min(from + 1, POSES.length - 1)][side];
      const [sx, sz, ex, ez] = a.map((v, k) => mix(v, b[k], between));
      shoulder.rotation.set(sx, 0, s * (sz + wave * (side ? 1 : -0.5)));
      elbow.rotation.set(ex, 0, s * ez);
      if (side) grip = sz + ez;
    });
    duy.props.forEach((thing, i) => {
      if (!thing) return;
      const near = 1 - smooth(0.24, 0.46, Math.abs(at - FIRST - i));
      thing.visible = near > 0.01;
      thing.scale.setScalar(Math.max(0.001, near));
      if (i === 1 || i === 2 || i === 3) thing.rotation.set(0.2, 0, -grip - 0.38 + Math.sin(time * 2.2) * 0.08);
    });

    scene.updateMatrixWorld(true);
    let covered = false;
    HATS.forEach((name, i) => {
      const hat = hats[i];
      hat.visible = false;
      const down = fall(i);
      const pile = PILE.findIndex(([n]) => n === name);
      const back = drop(pile);
      if (back > 0) {
        const [, height, scale] = PILE[pile];
        const sway = Math.sin(time * 1.6 - pile * 0.5) * 0.02 * pile;
        spin.makeRotationZ(sway).scale(new THREE.Vector3(scale, scale, scale));
        move.makeTranslation(sway * -1.5, height + 0.44 * (1 - scale) - height * 0.02, -0.17 * height * 0.5);
        place(hat, 0, (1 - back * back) * 4.5, 0, move.clone().multiply(spin));
        covered ||= pile === 0 && back >= 1;
        return;
      }
      const away = clamp((at - (FIRST + i + 0.36)) / 0.34);
      if (away >= 1 || down <= 0) return;
      if (away > 0) {
        // The last one goes straight up, because it comes back on the pile
        const last = i === HATS.length - 1;
        const x = last ? 0 : away * 5.4;
        const y = last ? away * away * 9 : Math.sin(away * 2.2) * 1.5;
        place(hat, x, y, away * 0.6, spin.makeRotationZ(last ? 0 : away * -2.2));
        covered ||= away < 0.02;
      } else {
        place(hat, 0, (1 - down * down) * 4.6, 0, spin.makeRotationY((1 - down) * 2.4));
        covered ||= down >= 1;
      }
    });
    duy.freeHair.visible = !covered;
    duy.flatHair.visible = covered;

    // The camera steps back for the tall pile of hats
    const view = mix(6.4, 8.2, all);
    const middle = mix(0.38, 1.32, all);
    const far = view / 2 / Math.tan((camera.fov * Math.PI) / 360);
    camera.position.set(0, middle + far * 0.07, far);
    camera.lookAt(0, middle, 0);
    renderer.render(scene, camera);
  };

  return {
    render,
    resize(width, height, ratio) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    },
    dispose() {
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        const material = mesh.material as THREE.MeshPhysicalMaterial | undefined;
        material?.map?.dispose();
        material?.dispose?.();
      });
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}
