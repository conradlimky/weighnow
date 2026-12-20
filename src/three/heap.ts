/** Height-map piling, adapted from Malamaxing by Jenny Huynh. Units are metres. */
export interface Landing { x: number; y: number; z: number; yaw: number; tiltX: number; tiltZ: number }
export type Rng = () => number;
export const rng = (seed: number): Rng => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export interface Dish { base: number; rim: number; height: number; floor: number; curve: number }
export const BOWL: Dish = { base: 0.062, rim: 0.15, height: 0.088, floor: 0.006, curve: 1.6 }, CUP: Dish = { base: 0.04, rim: 0.058, height: 0.066, floor: 0.003, curve: 1 }, TOPPER: Dish = { base: 0.1, rim: 0.152, height: 0.088, floor: 0.02, curve: 1 };
export const dishFloor = (r: number, d: Dish) => (r < d.base ? d.floor : d.floor + (d.height - d.floor) * Math.pow((r - d.base) / (d.rim - d.base), d.curve));
export const dishRadius = (y: number, d: Dish) => d.base + (d.rim - d.base) * Math.pow(Math.min(1, Math.max(0, (y - d.floor) / (d.height - d.floor))), 1 / d.curve);
export const bowlFloor = (r: number) => dishFloor(r, BOWL), bowlRadiusAt = (y: number) => dishRadius(y, BOWL);

export class Heap {
  private cs: number; private nx: number; private nz: number; private h: Float32Array; top = 0;
  constructor(private kind: 'rect' | 'bowl', private a: number, private b: number, private dish = BOWL) {
    this.cs = dish === CUP ? 0.004 : 0.008; this.nx = Math.ceil((2 * a) / this.cs) + 1; this.nz = Math.ceil((2 * b) / this.cs) + 1; this.h = new Float32Array(this.nx * this.nz);
    if (kind === 'bowl') for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) this.h[j * this.nx + i] = dishFloor(Math.hypot(i * this.cs - a, j * this.cs - b), dish);
  }
  private scan(x: number, z: number, rx: number, rz: number, yaw: number, set?: number) {
    const c = Math.cos(yaw), s = Math.sin(yaw), r = Math.max(rx, rz); let m = 0;
    const i0 = Math.max(0, Math.floor((x - r + this.a) / this.cs)), i1 = Math.min(this.nx - 1, Math.ceil((x + r + this.a) / this.cs));
    const j0 = Math.max(0, Math.floor((z - r + this.b) / this.cs)), j1 = Math.min(this.nz - 1, Math.ceil((z + r + this.b) / this.cs));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = i * this.cs - this.a - x, dz = j * this.cs - this.b - z, u = (dx * c - dz * s) / rx, v = (dx * s + dz * c) / rz;
      if (u * u + v * v > 1) continue;
      const k = j * this.nx + i; if (set === undefined) m = Math.max(m, this.h[k]); else this.h[k] = Math.max(this.h[k], set);
    }
    return m;
  }
  heightAt(x: number, z: number) { return this.h[Math.round((z + this.b) / this.cs) * this.nx + Math.round((x + this.a) / this.cs)] ?? 0; }
  /** Raise the surface into a soft bump. */
  mound(x: number, z: number, r: number, y: number, dome: number) { const c = this.cs, i0 = Math.max(0, Math.floor((x - r + this.a) / c)), i1 = Math.min(this.nx - 1, Math.ceil((x + r + this.a) / c)), j0 = Math.max(0, Math.floor((z - r + this.b) / c)), j1 = Math.min(this.nz - 1, Math.ceil((z + r + this.b) / c)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(i * c - this.a - x, j * c - this.b - z) / r; if (d <= 1) { const k = j * this.nx + i, h = y + dome * Math.sqrt(1 - d * d); this.h[k] = Math.max(this.h[k], h); this.top = Math.max(this.top, h); } } }
  /** Nothing can rest below this height, e.g. the soup's surface. */
  flood(y: number) { for (let i = 0; i < this.h.length; i++) this.h[i] = Math.max(this.h[i], y); }
  /** Mark a piece that already has a place. */
  stamp(l: Landing, hx: number, hy: number, hz: number) { this.scan(l.x, l.z, hx * 0.86, hz * 0.86, l.yaw, l.y + hy * 0.62); this.top = Math.max(this.top, l.y + hy); }
  /** Find the lowest comfortable resting place for a piece with these half sizes. */
  land(hx: number, hy: number, hz: number, rand: Rng): Landing {
    let best = { x: 0, y: 0, z: 0, yaw: 0, cost: Infinity };
    for (let t = 0; t < 22; t++) {
      const yaw = this.kind === 'rect' ? (rand() - 0.5) * 1.5 : rand() * Math.PI * 2, c = Math.abs(Math.cos(yaw)), s = Math.abs(Math.sin(yaw));
      const ex = hx * c + hz * s, ez = hx * s + hz * c; let x: number, z: number;
      if (this.kind === 'rect') { x = (rand() * 2 - 1) * Math.max(0, this.a - ex); z = (rand() * 2 - 1) * Math.max(0, this.b - ez); }
      else { const r = Math.sqrt(rand()) * Math.max(this.dish.rim * 0.08, this.dish.rim * 0.813 - Math.max(hx, hz) * 0.62), a = rand() * 6.283; x = Math.cos(a) * r; z = Math.sin(a) * r; }
      const y = this.scan(x, z, hx * 0.72, hz * 0.72, yaw) + hy * 0.86;
      const cost = y + (this.kind === 'bowl' ? Math.hypot(x, z) * 0.12 : 0);
      if (cost < best.cost) best = { x, y, z, yaw, cost };
    }
    this.scan(best.x, best.z, hx * 0.86, hz * 0.86, best.yaw, best.y + hy * 0.62); this.top = Math.max(this.top, best.y + hy);
    return { x: best.x, y: best.y, z: best.z, yaw: best.yaw, tiltX: (rand() - 0.5) * 0.32, tiltZ: (rand() - 0.5) * 0.32 };
  }
}
