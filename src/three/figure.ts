import { BufferGeometry, type Camera, Color, DynamicDrawUsage, Euler, Frustum, Group, InstancedMesh, Matrix4, Mesh, MeshLambertMaterial, Object3D, Quaternion, Raycaster, Sphere, Vector3 } from 'three';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import type { Look } from '../core/settings';
import type { Person } from '../data/types';
import { unpackBody } from './geo';

export type Parts = Map<string, BufferGeometry>;
export function readParts(file: GLTF): Parts { const out: Parts = new Map(); file.scene.updateMatrixWorld(true); file.scene.traverse((o) => { const m = o as Mesh; if (m.isMesh) out.set(m.name || m.parent!.name, unpackBody(m.geometry, m.matrixWorld)); }); return out; }

/** Characters light themselves: a clean, bright toon gradient with no room shadows on them. */
export function toon(fade = '') {
  const m = new MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>' + fade).replace('#include <opaque_fragment>', 'float up = smoothstep(-1., .75, normal.y * .72 + normal.z * .5 - normal.x * .16); outgoingLight = diffuseColor.rgb * mix(vec3(.84, .80, .86), vec3(1.05, 1.045, 1.03), up) + .05 * smoothstep(.62, .98, normal.y * .7 + normal.z * .62 - normal.x * .3);\n#include <opaque_fragment>'); }; return m;
}
export const SHOULDER = { x: 0.21, y: 0.49, z: 0.02 };

/** One character you can dress up and pose. Faces -z, feet on the floor. */
export class Figure extends Group {
  readonly trunk = new Group(); readonly legs: Group[] = []; readonly arms: Group[] = []; private bits: Record<string, Mesh> = {}; private tint: MeshLambertMaterial; private plain: MeshLambertMaterial; private hat = ''; private specs = ''; private blink = 2; mood: 'calm' | 'happy' = 'calm'; private moodT = 0; talking = 0; private t = 0; private base = { x: 1, y: 1, z: 1 };
  constructor(private parts: Parts, fade = '') {
    super(); this.plain = toon(fade); this.tint = toon(fade); this.trunk.position.y = 0.15; this.add(this.trunk); const put = (n: string, to: Object3D, tinted = false) => { const m = new Mesh(parts.get(n)!, tinted ? this.tint : this.plain); to.add(m); this.bits[n] = m; return m; };
    put('stand', this.trunk, true); for (const n of ['face', 'eyes', 'happy', 'smile', 'open', 'pack']) put(n, this.trunk); this.bits.happy.visible = this.bits.open.visible = false;
    for (const [n, d] of [['armL', -1], ['armR', 1]] as const) { const g = new Group(); g.position.set(d * SHOULDER.x, SHOULDER.y, -SHOULDER.z); put(n, g, true); this.arms.push(g); this.trunk.add(g); }
    for (const [n, d] of [['legL', -1], ['legR', 1]] as const) { const g = new Group(); g.position.set(d * 0.105, 0.3, 0); put(n, g, true); this.legs.push(g); this.add(g); }
  }
  dress(k: Look) {
    this.tint.color.set(k.colour); this.base = { x: k.wide, y: k.tall, z: k.deep }; this.squash(1, 1); for (const g of this.legs) { g.scale.set(0.6 + 0.4 * k.wide * k.feet, 1, k.feet); g.position.x = Math.sign(g.position.x) * 0.105 * k.wide; }
    this.hat = this.wear(this.hat, k.hat ? 'hat-' + k.hat : ''); this.specs = this.wear(this.specs, k.face); this.bits.pack.visible = k.bag;
  }
  private wear(was: string, now: string) { if (was === now) return now; if (was) { this.trunk.remove(this.bits[was]); delete this.bits[was]; } const g = now && this.parts.get(now); if (!g) return ''; const m = new Mesh(g, this.plain); this.bits[now] = m; this.trunk.add(m); return now; }
  squash(y: number, x: number) { this.trunk.scale.set(this.base.x * x, this.base.y * y, this.base.z * x); }
  cheer(sec = 1.1) { this.moodT = sec; this.talking = sec * 0.8; }
  /** Blinking, talking and being delighted. Returns true while something moved. */
  live(dt: number) {
    this.t += dt; this.blink -= dt; if (this.blink < -0.13) this.blink = 2 + Math.random() * 3.5; this.moodT = Math.max(0, this.moodT - dt); this.talking = Math.max(0, this.talking - dt); const glad = this.moodT > 0, shut = this.blink < 0, open = glad || (this.talking > 0 && Math.sin(this.t * 26) > -0.2), b = this.bits, was = +b.eyes.visible + 2 * +b.open.visible;
    b.happy.visible = glad; b.eyes.visible = !glad && !shut; b.open.visible = open; b.smile.visible = !open; return was !== +b.eyes.visible + 2 * +b.open.visible || glad || this.talking > 0;
  }
}

/** Poses where the figure is on its feet: `wave` greets, `stand` just waits. */
const STAND = new Set(['wave', 'stand']);
type Seat = Person & { phase: number; talk: number; next: number; turnTo: number; act: number; poke: number };
const damp = (k: number, dt: number) => 1 - Math.exp(-k * dt), POKE = 1.1;
/** Everyone eating in the shop, plus the server. One draw call per body part, however many guests there are. */
export class Crowd extends Group {
  readonly seats: Seat[]; private sets: { mesh: InstancedMesh; who: number[]; live: number[]; tints: Color[]; part: string }[] = []; private seen: boolean[]; private cone = new Frustum(); private ball = new Sphere(new Vector3(), 1.15); private t = 0; server: number; serve = 0; private m = new Matrix4(); private q = new Quaternion();
  constructor(parts: Parts, people: Person[], cup: boolean, fade: string, till?: Vector3) {
    super(); this.seen = people.map(() => true); this.seats = people.map((p, i) => ({ ...p, phase: i * 1.7, talk: 0, next: 1.5 + i * 1.9, turnTo: 0, act: 0, poke: 0 })); this.server = till ? people.reduce((best, p, i) => (p.apron && (best < 0 || Math.hypot(p.at[0] - till.x, p.at[2] - till.z) < Math.hypot(people[best].at[0] - till.x, people[best].at[2] - till.z)) ? i : best), -1) : people.findIndex((p) => p.apron && p.at[2] < -8.8); const all = people.map((_, i) => i), sit = all.filter((i) => !STAND.has(people[i].pose)), up = all.filter((i) => STAND.has(people[i].pose)), mat = toon(fade);
    const set = (part: string, who: number[], tinted = false) => { const g = parts.get(part); if (!who.length || !g) return; const mesh = new InstancedMesh(g, mat, who.length); mesh.instanceMatrix.setUsage(DynamicDrawUsage); mesh.frustumCulled = false; const tints = people.map((p) => new Color(tinted ? p.colour : '#fff')); who.forEach((i, k) => mesh.setColorAt(k, tints[i])); mesh.instanceColor?.setUsage(DynamicDrawUsage); this.sets.push({ mesh, who, live: who, tints, part }); this.add(mesh); };
    set('sit', sit, true); set('stand', up, true); set('legL', up, true); set('legR', up, true); set('armL', all, true); set('armR', all, true); for (const p of ['face', 'eyes', 'smile', 'open']) set(p, all); set('apron', all.filter((i) => people[i].apron)); set(cup ? 'spoon' : 'sticks', sit.filter((i) => people[i].pose === 'eat')); for (const h of new Set(people.map((p) => p.hat).filter(Boolean))) set('hat-' + h, all.filter((i) => people[i].hat === h));
    this.step(0);
  }
  /** Who is under this ray, if anyone. */
  pick(rc: Raycaster) { const hit = rc.intersectObjects(this.sets.filter((q) => ['sit', 'stand', 'face', 'armL', 'armR', 'apron'].includes(q.part) || q.part.startsWith('hat-')).map((q) => q.mesh), false)[0]; if (!hit || hit.instanceId === undefined) return -1; return this.sets.find((q) => q.mesh === hit.object)!.live[hit.instanceId]; }
  /** Leave out everyone the camera can't see. */
  look(cam: Camera) {
    this.cone.setFromProjectionMatrix(this.m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); let on = false; this.seats.forEach((s, i) => { this.ball.center.set(s.at[0], s.at[1] + 0.6, s.at[2]); const v = this.cone.intersectsSphere(this.ball); if (v !== this.seen[i]) { this.seen[i] = v; on = true; } }); if (!on) return;
    for (const q of this.sets) { q.live = q.who.filter((i) => this.seen[i]); q.mesh.count = q.live.length; q.mesh.visible = q.live.length > 0; q.live.forEach((i, k) => q.mesh.setColorAt(k, q.tints[i])); q.mesh.instanceColor!.needsUpdate = true; q.mesh.boundingSphere = null; } this.step(0);
  }
  /** Tapped: a happy hop and a wave. Returns false if they are still mid-hop. */
  poke(i: number) { const s = this.seats[i]; if (!s || s.poke > POKE * 0.4) return false; s.poke = POKE; return true; }
  get busy() { return this.seats.some((s) => s.poke > 0); }
  /** Everyone breathes, looks about and eats. `lively` false holds them still. */
  step(dt: number, lively = true) {
    this.t += dt; const { t, m, q } = this, e = new Euler(), v = new Vector3(), one = new Vector3(1, 1, 1);
    this.serve = Math.max(0, this.serve - dt);
    this.seats.forEach((s, i) => { if (lively) { s.next -= dt; if (s.next <= 0 && i !== this.server) { s.next = 5 + Math.random() * 9; s.turnTo = (Math.random() - 0.5) * 0.5; } s.act += (0.35 - s.act) * damp(1.5, dt); } s.talk = Math.max(0, s.talk - dt); s.poke = Math.max(0, s.poke - dt); });
    const pose = (i: number) => { // where the body is, and how far each arm swings
      const s = this.seats[i], k = t * 1.5 + s.phase, up = STAND.has(s.pose), still = s.pose === 'stand', glad = i === this.server && this.serve > 0, pk = s.poke > 0 ? 1 - s.poke / POKE : 0, joy = s.poke > 0 ? Math.sin(Math.PI * pk) : 0, hopUp = s.poke > 0 ? Math.abs(Math.sin(pk * Math.PI * 2)) * (up ? 0.16 : 0.09) : 0, bob = Math.sin(k * 1.3) * 0.006 + hopUp + (glad ? Math.abs(Math.sin(this.serve * 7)) * 0.05 : 0), bite = s.pose === 'eat' ? Math.max(0, Math.sin(k * 0.9)) ** 2 : 0;
      e.set(-0.04 - bite * 0.07 + (glad ? -0.12 * Math.sin(Math.min(1, this.serve) * Math.PI) : 0), Math.sin(k * 0.37) * 0.10 + s.turnTo * s.act + joy * Math.sin(pk * Math.PI * 4) * 0.35, Math.sin(k * 0.8) * 0.022, 'YXZ'); const hop = s.pose === 'cheer' ? Math.max(0, Math.sin(k * 0.6)) : 0;
      const z0 = up ? 0.15 : 0.45; const root = new Matrix4().makeRotationY(s.turn).setPosition(s.at[0], s.at[1] + z0, s.at[2]), sq = s.poke > 0 ? (0.5 - Math.abs(Math.sin(pk * Math.PI * 2))) * 0.12 * joy : 0, body = root.clone().multiply(m.compose(v.set(0, bob, 0), q.setFromEuler(e), new Vector3(1 + sq * 0.6, 1 - sq, 1 + sq * 0.6)));
      const right = up ? ((i === this.server && !glad) || still ? 0.35 + Math.sin(k) * 0.05 : 1.75 + Math.sin(t * 9) * 0.14) : s.pose === 'eat' ? bite * 1.02 : s.pose === 'cheer' ? hop * 1.9 : Math.sin(k) * 0.05 + s.act * 0.5 * Math.abs(Math.sin(t * 5 + s.phase)), left = up ? 0.35 + Math.sin(k + 1) * 0.05 + (glad ? 1.2 : 0) : Math.sin(k + 2) * 0.05 + s.act * 0.35 * Math.abs(Math.sin(t * 4.3 + s.phase)), wag = up && !still && (glad || i !== this.server) ? Math.sin(t * 9) * 0.3 : bite * 0.28;
      if (joy > 0) { const a = 2.7 * Math.min(1, joy * 2.2); return { root, body, right: Math.max(right, a), left: Math.max(left, a), wag: Math.sin(t * 14) * 0.35 * joy }; }
      return { root, body, right, left, wag };
    };
    const all = this.seats.map((_, i) => (this.seen[i] ? pose(i) : null!)); const arm = (b: Matrix4, d: number, up: number, wag: number) => b.clone().multiply(new Matrix4().compose(v.set(d * SHOULDER.x, SHOULDER.y, -SHOULDER.z), new Quaternion().setFromEuler(new Euler(up, 0, d * -0.02)).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), wag)), one));
    for (const set of this.sets) { set.live.forEach((i, k) => {
      const a = all[i], s = this.seats[i], hide = new Matrix4().makeScale(0, 0, 0); let w = a.body; const talk = s.talk > 0 || s.poke > 0.15 || (i === this.server && this.serve > 0.2), open = talk && Math.sin(t * 24 + s.phase) > -0.2;
      if (set.part === 'armR' || set.part === 'sticks' || set.part === 'spoon') w = arm(a.body, 1, a.right, a.wag); else if (set.part === 'armL') w = arm(a.body, -1, a.left, 0); else if (set.part === 'legL' || set.part === 'legR') w = a.root.clone().multiply(new Matrix4().makeTranslation(set.part === 'legL' ? -0.105 : 0.105, 0.15, 0)); else if (set.part === 'eyes' && Math.sin(t * 1.1 + s.phase * 3) > 0.985) w = hide; else if (set.part === 'open' && !open) w = hide; else if (set.part === 'smile' && open) w = hide;
      set.mesh.setMatrixAt(k, w); }); set.mesh.instanceMatrix.needsUpdate = true; }
  }
}
