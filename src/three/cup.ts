import { BufferAttribute, BufferGeometry } from 'three';
import { CUP, dishRadius, rng, type Heap } from './heap';

/** Soft-serve is one long ridged rope wound up inside the cup and then into a peak. Each pour adds the next length of it. */
export const ROPE = 0.0118, TURN = 5, RIM_AT = 17, PEAK = 27;
export function ropeAt(u: number) { // u counts pours
  const a = (u / TURN) * Math.PI * 2, base = CUP.floor + ROPE * 0.86; if (u <= RIM_AT) { const y = base + (u / TURN) * 0.0166, r = Math.max(0.012, dishRadius(y, CUP) - ROPE * 0.96); return { x: Math.cos(a) * r, y, z: Math.sin(a) * r, r, a }; }
  const y0 = base + (RIM_AT / TURN) * 0.0166, r0 = dishRadius(y0, CUP) - ROPE * 0.96, s = Math.min(1, (u - RIM_AT) / (PEAK - RIM_AT)), r = r0 * (1 - s) ** 0.82; return { x: Math.cos(a) * r, y: y0 + 0.05 * s ** 0.9, z: Math.sin(a) * r, r, a };
}
const made = new Map<string, BufferGeometry>(), N = 14, L = 8;
/** Geometry of pour number `i`. The last one ends in a little curl. */
export function rope(i: number, last: boolean) {
  const key = i + (last ? 'e' : ''), hit = made.get(key); if (hit) return hit; const P: number[] = [], Q: number[] = [], I: number[] = [];
  for (let k = 0; k <= L; k++) {
    const t = k / L, u = i + t, c = ropeAt(u), d = ropeAt(u + 0.02), dx = d.x - c.x, dy = d.y - c.y, dz = d.z - c.z, l = Math.hypot(dx, dy, dz) || 1, tx = dx / l, ty = dy / l, tz = dz / l; let ox = c.x, oz = c.z; const o = Math.hypot(ox, oz) || 1; ox /= o; oz /= o; const bx = ty * oz, by = tz * ox - tx * oz, bz = -ty * ox, bl = Math.hypot(bx, by, bz) || 1, sg = by < 0 ? -1 : 1;
    const end = last ? (t < 0.55 ? 1 : Math.max(0.06, 1 - ((t - 0.55) / 0.45) ** 1.6)) : 1, lift = last && t > 0.55 ? ((t - 0.55) / 0.45) ** 2 * 0.007 : 0, start = i === 0 && k === 0 ? 0.3 : 1, r = ROPE * end * start, twist = u * 2.4;
    for (let j = 0; j < N; j++) { const a = (j / N) * Math.PI * 2, ridge = 1 + 0.115 * Math.cos(a * 6 + twist), ca = Math.cos(a) * ridge, sa = Math.sin(a) * ridge, nx = ox * Math.cos(a) + (bx / bl) * sg * Math.sin(a), ny = (by / bl) * sg * Math.sin(a), nz = oz * Math.cos(a) + (bz / bl) * sg * Math.sin(a); P.push(c.x + (ox * ca + (bx / bl) * sg * sa) * r, c.y + lift + (by / bl) * sg * sa * r, c.z + (oz * ca + (bz / bl) * sg * sa) * r); const g = 0.45 * Math.sin(a * 6 + twist); Q.push(nx - g * -ox * Math.sin(a), ny - g * Math.cos(a) * 0.6, nz - g * -oz * Math.sin(a)); }
  }
  const mid = P.length / 3; for (let k = 0; k <= L; k++) { const c = ropeAt(i + k / L); P.push(0, c.y + ROPE * 0.42, 0, c.x * 0.92, c.y + ROPE * 0.3, c.z * 0.92); Q.push(0, 1, 0, 0, 1, 0); } // fills the middle of the swirl
  for (let k = 0; k < L; k++) { for (let j = 0; j < N; j++) { const a = k * N + j, b = k * N + ((j + 1) % N); I.push(a, b, b + N, a, b + N, a + N); } const m = mid + k * 2; I.push(m, m + 3, m + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(Q), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array((P.length / 3) * 2), 2)); g.setIndex(I); made.set(key, g); return g;
}
/** Tell the pile where the yoghurt's surface is, so toppings sit on it. */
export function settle(heap: Heap, pours: number) { for (let i = 0; i < pours; i++) for (let k = 0; k < 6; k++) { const c = ropeAt(i + k / 6); heap.mound(c.x, c.z, ROPE * 1.02, c.y, ROPE * 0.94); heap.mound(c.x * 0.5, c.z * 0.5, Math.max(0.006, c.r * 0.52), c.y + ROPE * 0.3, 0); } }
/** A thin ribbon of sauce zig-zagging over whatever is in the cup. */
export function drizzle(heap: Heap, seed: number) {
  const r = rng(seed * 53 + 9), turn = r() * 6.28, P: number[] = [], Q: number[] = [], I: number[] = [], n = 74, M = 7, R = 0.047, c: number[][] = []; const ct = Math.cos(turn), st = Math.sin(turn);
  for (let k = 0; k <= n; k++) { const t = k / n, z = (t * 2 - 1) * R * 0.86, half = Math.sqrt(Math.max(0, R * R - z * z)), x = Math.sin(t * Math.PI * 7.5 + r() * 0.12) * half; const X = x * ct - z * st, Z = x * st + z * ct; c.push([X, heap.heightAt(X, Z), Z]); }
  for (let p = 0; p < 2; p++) for (let k = 1; k < n; k++) c[k][1] = Math.max(c[k][1] - 0.0015, (c[k - 1][1] + c[k + 1][1] + c[k][1]) / 3); const w = c.map((_, k) => 0.0027 * Math.min(1, (k + 2) / 5, (n - k + 2) / 5) * (0.8 + r() * 0.35));
  c.forEach(([x, y, z], k) => { const a = c[Math.max(0, k - 1)], b = c[Math.min(n, k + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, sx = dz / l, sz = -dx / l; for (let j = 0; j < M; j++) { const q = (j / M) * Math.PI * 2, u = Math.cos(q), v = Math.sin(q); P.push(x + sx * u * w[k] * 1.25, y + 0.0012 + v * w[k] * 0.8, z + sz * u * w[k] * 1.25); Q.push(sx * u, v, sz * u); } if (k < n) for (let j = 0; j < M; j++) { const s = k * M + j, e = k * M + ((j + 1) % M); I.push(s, e, e + M, s, e + M, s + M); } });
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(Q), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array((P.length / 3) * 2), 2)); g.setIndex(I); return g;
}
