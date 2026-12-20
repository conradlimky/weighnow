import { BoxGeometry, DoubleSide, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshStandardMaterial, Object3D, SphereGeometry, TubeGeometry, Vector2, Vector3, CatmullRomCurve3, type BufferGeometry } from 'three';
import type { Treat } from '../data/types';
import { FY } from './slots';
import { rng } from './heap';

/** Most scoops of one thing, and how many pieces a scoop drops. */
export const MAX_TREAT = 3;
const PIECES: Record<Treat['shape'], number> = { cream: 0, cube: 6, slab: 4, bean: 14, pearl: 10, crumb: 18 };
/** The paper cup's place on the station's counter, in the same frame as a chiller section. Must match ocd()'s station in art/shops.py. */
export const CUP_SPOT = new Vector3(0.33, 0.87, -(FY + 0.13));
/** Where each thing is on the counter, for tapping it: six wells in two rows, then the ice cream machine. */
export const wellAt = (i: number) => i < 0 ? new Vector3(0.6, 1.36, -(FY + 0.22)) : new Vector3(-0.64 + (i % 3) * 0.36, 0.88, -(FY + 0.19 + Math.floor(i / 3) * 0.385));

/** A paper cup of soft serve and scooped toppings. Everything is made once; adding a scoop only lets more pieces fall in. */
export class TreatCup extends Group {
  private cream: Mesh; private level = 0; private shown = 0; private piles: { mesh: InstancedMesh; kind: Treat; want: number; at: Vector3[]; turn: Vector3[]; t: number[]; n: number }[] = [];
  constructor(private kinds: Treat[], paper: string) {
    super(); const skin = (color: string, roughness = 0.5) => new MeshStandardMaterial({ color, roughness, side: DoubleSide, envMapIntensity: 1 });
    const cup = new Mesh(new LatheGeometry([[0, 0], [0.036, 0], [0.037, 0.003], [0.051, 0.074], [0.0535, 0.076], [0.0535, 0.079], [0.05, 0.078], [0.036, 0.006], [0, 0.006]].map(([x, y]) => new Vector2(x, y)), 36), skin(paper, 0.7)); this.add(cup);
    const turns = 3.4, pts = Array.from({ length: 70 }, (_, i) => { const k = i / 69, a = k * turns * Math.PI * 2, r = 0.029 * (1 - k) ** 0.8; return new Vector3(Math.cos(a) * r, k * 0.088, Math.sin(a) * r); });
    const g = new TubeGeometry(new CatmullRomCurve3(pts), 90, 0.0175, 8, false), p = g.attributes.position, c = new Vector3(); // thinner toward the tip
    for (let i = 0; i <= 90; i++) { const k = i / 90, s = 1 - 0.72 * k ** 1.6; new CatmullRomCurve3(pts).getPointAt(k, c); for (let j = 0; j <= 8; j++) { const n = i * 9 + j; p.setXYZ(n, c.x + (p.getX(n) - c.x) * s, c.y + (p.getY(n) - c.y) * s, c.z + (p.getZ(n) - c.z) * s); } }
    g.computeVertexNormals(); this.cream = new Mesh(g, skin(kinds.find((k) => k.shape === 'cream')?.colour ?? '#f7a8b8', 0.42)); this.cream.position.y = 0.05; this.add(this.cream);
    const G: Record<string, BufferGeometry> = { cube: new BoxGeometry(0.0125, 0.0125, 0.0125), slab: new BoxGeometry(0.02, 0.007, 0.015), bean: new SphereGeometry(0.0052, 8, 6).scale(1.35, 0.95, 0.95), pearl: new SphereGeometry(0.0062, 12, 9), crumb: new BoxGeometry(0.0052, 0.004, 0.0045) };
    kinds.forEach((kind, q) => {
      if (kind.shape === 'cream') return; const per = PIECES[kind.shape], max = per * MAX_TREAT, mesh = new InstancedMesh(G[kind.shape], skin(kind.colour, kind.shape === 'crumb' ? 0.7 : 0.22), max), r = rng(q * 131 + 7); mesh.frustumCulled = false; mesh.count = 0; this.add(mesh);
      this.piles.push({ mesh, kind, want: 0, n: 0, t: new Array(max).fill(1), at: Array.from({ length: max }, () => new Vector3(r() * Math.PI * 2, r(), r())), turn: Array.from({ length: max }, () => new Vector3(r() * 3, r() * 3, r() * 3)) });
    });
    this.set({}, true);
  }
  /** Show this many scoops of each. Returns true if something was added. */
  set(items: Record<string, number>, now = false) {
    const was = this.level; this.level = Math.min(MAX_TREAT, items[this.kinds.find((k) => k.shape === 'cream')?.id ?? ''] ?? 0); if (now) this.shown = this.level; let more = this.level > was;
    for (const p of this.piles) { const n = Math.min(MAX_TREAT, items[p.kind.id] ?? 0) * PIECES[p.kind.shape]; if (n > p.want) { more = true; for (let i = p.want; i < n; i++) p.t[i] = now ? 1 : -((i - p.want) * 0.028); } p.want = n; p.mesh.count = n; p.mesh.frustumCulled = false; /* its bounds were measured while the cup was empty */ }
    this.lay(); return more;
  }
  /** Pieces rest on the swirl when there is one, and fill the cup when there isn't. */
  private lay() {
    const o = new Object3D(), total = this.piles.reduce((s, p) => s + p.want, 0), size = this.shown ? 0.62 + 0.2 * this.shown : 0; this.cream.visible = size > 0.01; if (size) this.cream.scale.setScalar(size); let before = 0;
    for (const p of this.piles) {
      for (let i = 0; i < p.want; i++) {
        const a = p.at[i].x, u = p.at[i].y, v = p.at[i].z, t = Math.min(1, Math.max(0, p.t[i])), drop = (1 - t * t) * 0.2;
        if (size) { // half sit in a ring between the swirl and the rim, half cling to the swirl itself
          const k = 0.3 + (u - 0.5) * 1.05, ring = u < 0.5, rr = ring ? 0.034 + 0.013 * (u * 2) : (0.029 * (1 - k) ** 0.8 + 0.0175 * (1 - 0.72 * k ** 1.6)) * size + 0.001; o.position.set(Math.cos(a) * rr, (ring ? 0.078 + v * 0.009 : 0.05 + k * 0.088 * size) + drop, Math.sin(a) * rr); }
        else { const fill = Math.min(1, total / 60), k = (before + i) / Math.max(1, total), rr = 0.04 * Math.sqrt(u); o.position.set(Math.cos(a) * rr, 0.014 + fill * 0.06 * k + 0.012 * v + drop, Math.sin(a) * rr); }
        o.rotation.set(p.turn[i].x, p.turn[i].y, p.turn[i].z); o.scale.setScalar(t > 0 ? 1.12 : 0.0001); o.updateMatrix(); p.mesh.setMatrixAt(i, o.matrix as Matrix4);
      }
      before += p.want; p.mesh.instanceMatrix.needsUpdate = true;
    }
  }
  /** Moves anything still falling. Returns true while there is something to see. */
  tick(dt: number) {
    let busy = false; if (Math.abs(this.shown - this.level) > 0.002) { this.shown += (this.level - this.shown) * (1 - Math.exp(-7 * dt)); busy = true; } else if (this.shown !== this.level) { this.shown = this.level; busy = true; }
    for (const p of this.piles) for (let i = 0; i < p.want; i++) if (p.t[i] < 1) { p.t[i] = Math.min(1, p.t[i] + dt / 0.34); busy = true; }
    if (busy) this.lay(); return busy;
  }
}
