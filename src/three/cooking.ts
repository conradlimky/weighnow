import { BufferAttribute, BufferGeometry } from 'three';
import { BOWL, bowlFloor, rng } from './heap';

type V3 = [number, number, number];
/** What heat does to one ingredient. `brown` is how far meat darkens, `tint` is a colour wash, `scale` is shrinking or wilting. */
export interface Done { brown?: number; fried?: boolean; tint?: V3; scale?: V3 }
export const BOILED: Record<string, Done> = {
  beef: { brown: 0.98, scale: [0.9, 0.94, 0.92] }, lamb: { brown: 0.72, scale: [0.9, 0.94, 0.92] }, porkbelly: { brown: 0.8, scale: [0.88, 1.15, 0.92] }, chicken: { brown: 0.16, tint: [1, 0.95, 0.84] },
  spam: { brown: 0.4 }, sausage: { tint: [0.82, 0.62, 0.55] }, blood: { tint: [0.5, 0.36, 0.34] },
  bokchoy: { tint: [0.62, 0.84, 0.36], scale: [0.95, 0.62, 0.95] }, napa: { tint: [0.86, 0.86, 0.5], scale: [0.95, 0.6, 0.95] }, broccoli: { tint: [0.66, 0.9, 0.42] }, kelp: { tint: [0.7, 0.8, 0.5] }, enoki: { tint: [0.94, 0.84, 0.62], scale: [1, 0.75, 1] }, woodear: { tint: [0.75, 0.68, 0.62] }, corn: { tint: [1, 0.9, 0.6] },
  potato: { tint: [1, 0.94, 0.66] }, lotus: { tint: [0.95, 0.83, 0.74] }, fishslice: { tint: [1, 0.95, 0.88], scale: [0.92, 1.25, 0.92] },
  puff: { tint: [0.86, 0.66, 0.44], scale: [1, 0.86, 1] }, beancurd: { tint: [0.92, 0.78, 0.55] }, frozentofu: { tint: [0.96, 0.82, 0.62] }, cheesetofu: { tint: [1, 0.9, 0.68] }, fishtofu: { tint: [0.9, 0.74, 0.55] }, ricecake: { tint: [1, 0.93, 0.83] },
  kingoyster: { tint: [0.92, 0.82, 0.66], scale: [0.9, 0.95, 0.9] }, shiitake: { tint: [0.85, 0.75, 0.66] }, beansprout: { tint: [0.95, 0.92, 0.75], scale: [1, 0.8, 1] }, lettuce: { tint: [0.7, 0.86, 0.44], scale: [0.95, 0.6, 0.95] }, carrot: { tint: [1, 0.9, 0.78] }, okra: { tint: [0.74, 0.84, 0.56] }, bamboo: { tint: [0.95, 0.88, 0.7] }, pumpkin: { tint: [1, 0.86, 0.6] },
  taukwa: { tint: [0.94, 0.82, 0.6] }, youtiao: { tint: [0.84, 0.68, 0.5], scale: [1, 0.9, 1] }, mantou: { tint: [0.9, 0.74, 0.55] }, udon: { tint: [1, 0.95, 0.86] }, friedegg: { tint: [0.95, 0.84, 0.66] }, meatball: { brown: 0.3 }, dumpling: { tint: [1, 0.96, 0.9] },
  scallop: { tint: [1, 0.92, 0.84] }, roeball: { tint: [1, 0.95, 0.86] }, lobsterball: { tint: [1, 0.8, 0.66] }, tako: { tint: [0.9, 0.7, 0.7] }, otah: { tint: [0.86, 0.8, 0.6] },
  quail: { tint: [1, 0.95, 0.86] }, fishball: { tint: [1, 0.95, 0.86] }, cuttle: { tint: [1, 0.94, 0.86] }, shrimpball: { tint: [1, 0.76, 0.6] }, crab: { tint: [1, 0.84, 0.72] }, prawn: { tint: [1, 0.66, 0.46], scale: [0.93, 1, 0.93] }, squid: { tint: [1, 0.86, 0.8], scale: [0.86, 1.2, 0.86] }, octopus: { tint: [0.8, 0.5, 0.5], scale: [0.88, 1.05, 0.88] }, clam: { tint: [0.95, 0.84, 0.7] }, mussel: { tint: [0.95, 0.78, 0.6] },
};
/** Dried noodles come apart into strands instead of keeping their shape. */
/** Strands take their colour from `tint`, laid over this near-white food's texture. */
export const PLAIN = 'ricecake';
export const NOODLES: Record<string, { r: number; flat: number; wave: number; ds: number; len: number; tint: V3 }> = {
  instant: { r: 0.0028, flat: 1, wave: 0.0024, ds: 0.0034, len: 0.3, tint: [0.93, 0.62, 0.2] },
  glass: { r: 0.0031, flat: 0.5, wave: 0, ds: 0.0065, len: 0.4, tint: [0.84, 0.78, 0.72] },
  purplenoodle: { r: 0.003, flat: 0.8, wave: 0, ds: 0.0065, len: 0.38, tint: [0.5, 0.3, 0.56] },
  spinach: { r: 0.0029, flat: 0.8, wave: 0, ds: 0.0065, len: 0.38, tint: [0.45, 0.6, 0.13] },
};

/** Crisp version of a flat slice: the edge curls up, and battered fish turns lumpy. Same vertex count as the raw piece. */
export function crisp(src: BufferGeometry, id: string) {
  const g = src.clone(), p = g.attributes.position as BufferAttribute, n = g.attributes.normal as BufferAttribute, fish = id === 'fishslice'; let R = 0;
  for (let i = 0; i < p.count; i++) R = Math.max(R, Math.hypot(p.getX(i), p.getZ(i)));
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = Math.hypot(x, z) / R, a = Math.atan2(z, x);
    if (fish) { const b = 0.0022 * (1 + Math.sin(x * 610 + z * 270) * Math.sin(z * 540 - x * 190)); p.setXYZ(i, x * 0.95 + n.getX(i) * b, y * 1.7 + n.getY(i) * b, z * 0.95 + n.getZ(i) * b); }
    else p.setXYZ(i, x * 0.96, y + R * d * d * (0.16 + 0.13 * Math.sin(a * 2 + 0.6)), z * 0.96);
  }
  g.computeBoundingBox(); return g;
}

/** One portion of cooked noodles, draped over whatever is in the bowl. */
export function strands(id: string, o: { seed: number; count: number; x: number; z: number; ceil: number; broth: number | null; reach: number; height(x: number, z: number): number; uv: BufferAttribute }) {
  const k = NOODLES[id], rand = rng(o.seed * 977 + 13), S = Math.round(k.len / k.ds), SIDES = 5, nv = o.count * (S + 1) * SIDES, P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(o.count * S * SIDES * 6); let v = 0, q = 0;
  for (let s = 0; s < o.count; s++) {
    let x = o.x * 0.6 + (rand() - 0.5) * 0.1, z = o.z * 0.6 + (rand() - 0.5) * 0.1, h = rand() * 6.283, turn = (rand() - 0.5) * 50, y = -1; const ph = rand() * 6.283, lift = rand() * 0.009, w = Math.floor(rand() * o.uv.count), u0 = o.uv.getX(w), v0 = o.uv.getY(w), first = v;
    for (let i = 0; i <= S; i++) {
      turn = Math.max(-62, Math.min(62, turn + (rand() - 0.5) * 900 * k.ds)); h += turn * k.ds; const r = Math.hypot(x, z);
      if (r > o.reach * 0.8) { const home = Math.atan2(-z, -x); let d = home - h; d = Math.atan2(Math.sin(d), Math.cos(d)); h += d * 0.16 * Math.min(1, (r - o.reach * 0.8) / (o.reach * 0.2)); }
      x += Math.cos(h) * k.ds; z += Math.sin(h) * k.ds; const floor = bowlFloor(Math.min(r, BOWL.rim)) + k.r + 0.001;
      let to = Math.min(o.height(x, z) + 0.002 + lift, o.ceil + lift); if (o.broth !== null) to = Math.max(to, o.broth + 0.0045 * Math.sin(i * k.ds * 46 + ph)); to = Math.max(to, floor); y = y < 0 ? to : y + (to - y) * Math.min(1, k.ds * 42); y = Math.max(y, floor);
      const sx = -Math.sin(h), sz = Math.cos(h), wob = k.wave * Math.sin((i * k.ds * 6.283) / 0.0155 + ph), cx = x + sx * wob, cz = z + sz * wob, t = k.r * Math.min(1, 0.35 + Math.min(i, S - i) * 0.3);
      for (let j = 0; j < SIDES; j++, v++) { const a = (j / SIDES) * 6.283, c = Math.cos(a), e = Math.sin(a); P[v * 3] = cx + sx * c * t; P[v * 3 + 1] = y + e * t * k.flat; P[v * 3 + 2] = cz + sz * c * t; N[v * 3] = sx * c; N[v * 3 + 1] = e; N[v * 3 + 2] = sz * c; U[v * 2] = u0; U[v * 2 + 1] = v0; }
    }
    for (let i = 0; i < S; i++) for (let j = 0; j < SIDES; j++) { const a = first + i * SIDES + j, b = first + i * SIDES + ((j + 1) % SIDES); I[q++] = a; I[q++] = a + SIDES; I[q++] = b; I[q++] = b; I[q++] = a + SIDES; I[q++] = b + SIDES; }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('normal', new BufferAttribute(N, 3)); g.setAttribute('uv', new BufferAttribute(U, 2)); g.setIndex(new BufferAttribute(I, 1)); return g;
}
export const strandVerts = (id: string) => (Math.round(NOODLES[id].len / NOODLES[id].ds) + 1) * 5;
