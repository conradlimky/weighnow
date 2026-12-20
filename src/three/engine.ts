import { BufferAttribute,
  AdditiveBlending, BackSide, BoxGeometry, BufferGeometry, CanvasTexture, CircleGeometry, Color, DoubleSide, Float32BufferAttribute, Group, HemisphereLight, ImageBitmapLoader,
  LatheGeometry, Material, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, MeshStandardMaterial, NormalBlending, Object3D, PerspectiveCamera, CylinderGeometry, Plane, PlaneGeometry, PMREMGenerator, Quaternion, Scene, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, Texture, TorusGeometry, Vector2, Vector3, WebGLRenderer, Raycaster, Euler,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Choice, Shop } from '../data/types';
import { averageGrams, averagePrice, money } from '../core/price';
import { MAX_EACH } from '../core/recipes';
import { calm, settings, watch } from '../core/settings';
import { brandRects } from '../data/signs';
import { BOILED, crisp, NOODLES, PLAIN, strands, strandVerts } from './cooking';
import { drizzle, PEAK, rope, ropeAt, settle } from './cup';
import { Crowd, Figure, readParts } from './figure';
import { Batch, unpack } from './geo';
import { BOWL, CUP, dishFloor, dishRadius, Heap, rng, TOPPER, type Landing } from './heap';
import { route } from './path';
import { bayOf, frameOf, FY, GRID_Y, ISLE_Y, pointsAt, SPOUT_Y, slotsFor, TD, TW, type Slot } from './slots';
import { Sound } from './sound';
import { asset } from '../assets';
import { flavour } from './flavour';
import { CUP_SPOT, TreatCup, wellAt } from './treat';

export type View = { at: 'walk' } | { at: 'bay'; bay: number } | { at: 'scale' } | { at: 'table' } | { at: 'treat' };
export interface Events { onView(v: View): void; onPick(id: string): void; onBowl(): void; /** Tapped something on the dessert station. */ onTreat?(id: string): void; onStalled?(): void;
  /** Someone speaks: `who` is the server or the player. Called with null when the bubble should go. */ onSay?(say: { who: 'server' | 'me'; text: string } | null): void; onBubble?(x: number, y: number): void }
type Piece = { id: string; seed: number; land: Landing; more?: Landing[]; at?: number; i0?: number };
type Tub = { batch: Batch; bed: [number, number]; bits: { g: BufferGeometry; m: Matrix4; v0: number; i0: number; y: number; x: number; z: number; r: number; R: number }[]; shown: number; want: number; stale: boolean };
export interface CookAs { spice: number; spicy: boolean; fried: string[] }
type Flight = { mesh: Mesh; piece: Piece; land: Landing; lead: boolean; from: Vector3; q0: Quaternion; t: number; tongs: boolean };

/** The checkout as first built, at the back right; `CK` carries it to where each shop has it. */
const SCALE = new Vector3(2.84, 1.002, -8.86), SCALE_MID = new Vector3(3.17, 1.12, -8.86);
/** How much of a spoonful's trip is carrying it over the cup; the rest is the fall. */
const CARRY = 0.62;
const LINE_Z = -7.95, GIRTH = 0.26, ME = 1.12, PITCH = [1.25, 0.82, 1.5, 0.95, 1.7, 1.1, 0.74, 1.4];
const damp = (k: number, dt: number) => 1 - Math.exp(-k * dt), clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x)), ease = (t: number) => t * t * (3 - 2 * t);

// Anything closer than arm's length dissolves instead of being sliced open by the camera.
const NEAR_FADE = '\n { float nf = smoothstep(.38, .95, 1. / gl_FragCoord.w); if (nf < .999) { vec2 px = floor(mod(gl_FragCoord.xy, 4.)); float th = fract(52.9829189 * fract(dot(px + .5, vec2(.06711056, .00583715)))); if (nf <= th) discard; } }\n';

export class Engine {
  readonly sound = new Sound();
  /** 1 when the weigh counter is at the back right, -1 at the back left. */ private W: number; private SCALE_AT: Vector3; /** How far along a long strip of bowls the camera has slid, on screens too narrow for all of it. */ private pan = 0; private RX = 4.5; private RD = 10; /** Where your bowl goes when you sit down. */ private TABLE_AT = new Vector3(-3.45, 0.755, -5.3); private CK = new Matrix4(); /** Where you stand to pay, across from the scale's middle, and which way you face. */ private CKX = 2.0; private CKYAW = -0.5; /** How far the checkout is turned from facing the back wall. */ private CKTURN = 0;
  /** The dessert station's paper cup. */ private sweet?: TreatCup; private sweets = 0;
  private ck(x: number, y: number, z: number) { return new Vector3(x, y, z).applyMatrix4(this.CK); }
  private r: WebGLRenderer; private scene = new Scene(); private cam = new PerspectiveCamera(50, 1, 0.05, 40);
  private lite: boolean; private food = new Map<string, { near: BufferGeometry; tub: BufferGeometry; h: Vector3 }>(); private slots: Slot[]; private cup: boolean; private dish = BOWL; private cream?: Batch; private creamMesh?: Mesh; private grow = 1; private growFrom = 0; private hold: { id: string; t: number; next: number; n: number; up: boolean; linger: number; x: number } | null = null; private stream?: Mesh; private spoon?: Mesh; private crowd?: Crowd; private hero!: Figure; private buddy!: Figure; private peek = 0; private way: Vector3[] = []; private saying: { who: 'server' | 'me'; t: number } | null = null; private stars?: Group; private starT = 0; private love = ''; private idle = 0; private foodMat!: MeshStandardMaterial;
  private bowl = new Group(); private bowlFood!: Mesh; private batch!: Batch; private loose!: Batch; private looseMesh!: Mesh; private tubs: Tub[] = []; private cookT = 1; private todo: Piece[] = []; private todoN = 0; private rest = 0; private late: Piece[] = []; private spools: (() => void)[] = []; private fried: string[] = []; private glaze = new Color('#fff'); private crispy = new Map<string, BufferGeometry>(); private heap!: Heap; private pieces: Piece[] = []; private seed = 1; private bump = 0; private cooked = false; private under!: Mesh; private size = 1;
  private broth!: Mesh; private flakes!: Mesh; private flights: Flight[] = []; private pool: Mesh[] = []; private tongs!: Group; private tongA!: Object3D; private tongB!: Object3D; private tongT = 0;
  private me = new Group(); private legs: Object3D[] = []; private shadow!: Mesh; private gait = 0; private stepAt = 0;
  private view: View = { at: 'walk' }; private yaw = 0; private pitch = 0.12; private goal: Vector3 | null = null; private next: View | null = null; private goalTime = 0; private routed = false; private readonly stick = new Vector2(); private keys = new Set<string>();
  private look = new Vector3(0, 1.6, -4); private lookTo = new Vector3(); private camTo = new Vector3(); private fovTo = 50; private nudge = 0; private hop: { from: Vector3; t: number } | null = null; private pour = 1; private rain = 1; private orbit = 0; private thud = false; private snap = true; private probe = new PerspectiveCamera(); private followDist = 2.5;
  private steam: Sprite[] = []; private steamT = 99; private display!: CanvasTexture; private dctx!: CanvasRenderingContext2D; private count: { t: number; to: [string, string] | null; min: number; max: number } | null = null;
  private raf = 0; private last = 0; private dirty = 3; private dead = false; private w = 1; private hgt = 1; private inset = 0; private insetR = 0;
  private dpr: number; private slow = 0; private frames = 0; private acc = 0; private lockDpr = false; private before = 0; private get reduced() { return calm(); }
  private drag: { id: number; x: number; y: number; x0: number; y0: number; t: number; moved: boolean; slid?: boolean } | null = null; private abort = new AbortController();
  readonly stats = { frames: 0, worst: 0, over50: 0, over33: 0, start: 0, calls: 0, tris: 0, times: [] as number[] };

  constructor(private canvas: HTMLCanvasElement, private shop: Shop, private ev: Events) {
    const L = shop.scene.layout; this.W = L.checkout ? 1 : L.weigh ?? 1; this.RX = L.room?.x ?? 4.5; this.RD = L.room?.d ?? 10; if (L.table) this.TABLE_AT.fromArray(L.table); if (L.checkout?.walk != null) { this.CKX = SCALE_MID.x + L.checkout.walk; this.CKYAW = -0.5 * Math.sign(L.checkout.walk || -1); } else this.CKYAW = -0.5 * this.W; if (L.checkout) { this.CKTURN = L.checkout.yaw ?? 0; this.CKYAW += this.CKTURN; this.CK.makeTranslation(L.checkout.x, 0, L.checkout.z).multiply(new Matrix4().makeRotationY(this.CKTURN)).multiply(new Matrix4().makeTranslation(-SCALE_MID.x, 0, -SCALE_MID.z)); } else this.CK.makeScale(this.W, 1, 1); this.SCALE_AT = this.ck(SCALE.x, SCALE.y, SCALE.z); this.lite = settings().light || matchMedia('(pointer: coarse)').matches || innerWidth < 900; this.slots = slotsFor(shop); this.cup = shop.words.holds === 'cup'; if (this.cup) this.dish = CUP; this.heap = this.newHeap(); this.love = settings().love[this.cup ? 'dessert' : 'mala'];
    this.r = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
    this.dpr = Math.min(devicePixelRatio, this.lite ? 2 : 2); this.scene.background = new Color('#cbb59d'); this.scene.add(this.cam); this.resize();
  }

  // ---------- loading: everything is prepared here so play never has to stop ----------
  async load(progress: (k: number) => void) {
    const s = this.lite ? '-lite' : ''; let done = 0; const step = <T,>(p: Promise<T>) => p.then((v) => { progress((++done / 13) * 0.85); return v; });
    const F = this.shop.scene.files, set = this.cup ? 'toppings' : 'food';
    const gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), bl = new ImageBitmapLoader().setOptions({ imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const tex = async (f: string, srgb = true) => { const t = new Texture(await bl.loadAsync(asset(f)) as unknown as HTMLImageElement); t.flipY = false; if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = this.lite ? 2 : 8; t.needsUpdate = true; return t; };
    const [shop, food, room, props, fc, fr, , far, blob, brand, mall, mroom, mprops] = await Promise.all([step(gl.loadAsync(asset(F + '.glb'))), step(gl.loadAsync(asset(`${set}${s}.glb`))), step(tex(`${F}-room${s}.webp`)), step(tex(`${F}-props${s}.webp`)), step(tex(`${set}${s}.webp`)), step(tex(`${set}-rough.webp`, false)), step(document.fonts.load('700 40px "Onest Variable"').catch(() => [])), step(gl.loadAsync(asset(`${set}-tub.glb`))), step(gl.loadAsync(asset('blob.glb'))), step(tex(F + '-brand.webp')), ...(this.shop.scene.layout.court ? [] : [step(gl.loadAsync(asset('mall.glb'))), step(tex(`mall-room${s}.webp`)), step(tex(`mall-props${s}.webp`))] as const)]);
    if (this.dead) return;
    this.buildEnv(); this.sound.warm();
    const vcol = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }); vcol.onBeforeCompile = (m) => { m.fragmentShader = m.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb *= vColor.rgb * vColor.rgb;' + NEAR_FADE.replace('.38, .95', '.5, 1.4')); };
    for (const [file, a, b] of [[shop, room, props], [mall, mroom, mprops]] as const) { if (!file) continue;
      const mats: Record<string, Material> = { room: new MeshBasicMaterial({ map: a }), props: new MeshBasicMaterial({ map: b }), detail: vcol, signs: vcol };
      file.scene.updateMatrixWorld(true); const found: Mesh[] = []; file.scene.traverse((o) => { if ((o as Mesh).isMesh) found.push(o as Mesh); });
      for (const m of found) { const k = Object.keys(mats).find((n) => m.name.startsWith(n) || m.parent?.name.startsWith(n)); if (!k) continue; m.material = mats[k]; m.matrixAutoUpdate = false; }
      this.scene.add(file.scene);
    }
    this.foodMat = new MeshStandardMaterial({ map: fc, roughnessMap: fr, roughness: 1, metalness: 0, vertexColors: true, side: DoubleSide, envMapIntensity: 1.05 });
    this.foodMat.onBeforeCompile = (m) => { m.fragmentShader = m.fragmentShader.replace('#include <color_fragment>', '#ifdef USE_COLOR_ALPHA\n diffuseColor.rgb *= vColor.rgb; float lum = pow(dot(diffuseColor.rgb, vec3(.45, .35, .2)), .75);\n if (vColor.a > .49) { float d = clamp((1. - vColor.a) * 2., 0., 1.); diffuseColor.rgb = mix(diffuseColor.rgb, lum * mix(vec3(.80, .56, .40), vec3(.37, .17, .08), d), min(1., d * 1.5)); }\n else { vec2 q = vMapUv * 210.; float n = .5 + .5 * sin(q.x * 1.3 + sin(q.y * 1.7) * 1.6) * sin(q.y * 1.1 + sin(q.x * .9) * 1.8); diffuseColor.rgb = mix(vec3(.74, .29, .04), vec3(.26, .07, .012), clamp(n * .75 + (.62 - lum) * .8, 0., 1.)) * (.45 + .75 * lum); }\n#endif'); };
    const tenth = new Matrix4().makeScale(0.1, 0.1, 0.1), read = (root: Object3D, put: (id: string, g: BufferGeometry) => void) => { root.updateMatrixWorld(true); root.traverse((o) => { const m = o as Mesh; if (!m.isMesh) return; const id = this.shop.ingredients.find((i) => i.id === m.name || i.id === m.parent?.name)?.id ?? (m.name === PLAIN || m.parent?.name === PLAIN ? PLAIN : undefined); /* noodles borrow its plain colour even where it is not sold */ if (id) put(id, unpack(m.geometry, tenth.clone().multiply(m.matrixWorld))); }); };
    read(food.scene, (id, g) => { const h = new Vector3(); g.boundingBox!.getSize(h).multiplyScalar(0.5); this.food.set(id, { near: g, tub: g, h }); }); read(far.scene, (id, g) => { this.food.get(id)!.tub = g; });
    const missing = this.shop.ingredients.filter((i) => !i.pour && !this.food.has(i.id)); if (missing.length) throw new Error('Missing 3D food: ' + missing.map((i) => i.id).join(', '));
    this.buildTubs(); await new Promise((r) => setTimeout(r)); this.buildLabels(); this.buildBowl(); this.buildTongs(); this.buildPeople(readParts(blob)); this.buildStars(); this.buildBrand(brand); this.buildDisplay(); this.buildSteam(); if (this.shop.treat) { this.sweet = new TreatCup(this.shop.treat.items, this.shop.treat.paper); this.scene.add(this.sweet); this.placeSweet(); } progress(0.9);
    // Fry one of everything and loosen some noodles behind the shutter, so pressing Cook has nothing left to prepare.
    for (const id of this.shop.fry) { this.crispy.set(id, crisp(this.food.get(id)!.near, id)); await new Promise((r) => setTimeout(r)); }
    for (const id of Object.keys(NOODLES)) if (this.food.has(id)) for (let k = 0; k < 2; k++) { strands(id, { seed: k + 1, count: 12, x: 0, z: 0, ceil: 0.06, broth: 0.06, reach: 0.11, height: () => 0.02, uv: this.food.get(PLAIN)!.near.attributes.uv as never }); await new Promise((r) => setTimeout(r)); }
    for (const t of [room, props, fc, fr, brand, mroom, mprops]) { if (!t) continue; this.r.initTexture(t); await new Promise((r) => setTimeout(r)); }
    // Draw every kind of material once, from each viewpoint, so no shader compiles mid-game.
    const hidden: Object3D[] = []; this.scene.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true; } o.frustumCulled = false; });
    await this.r.compileAsync(this.scene, this.cam).catch(() => {}); if (this.dead) return; this.r.render(this.scene, this.cam);
    this.scene.traverse((o) => { o.frustumCulled = true; }); for (const o of hidden) o.visible = false; this.bowlFood.frustumCulled = false; if (this.creamMesh) this.creamMesh.frustumCulled = false; this.crowd?.children.forEach((c) => (c.frustumCulled = false));
    this.me.position.set(0, 0, this.shop.scene.layout.court?.start ?? 2.6); this.setView({ at: 'walk' }); this.snap = false; this.aim(); this.cam.position.copy(this.camTo).add(this.reduced ? new Vector3() : new Vector3(1.5, 0.75, 1.9)); this.look.copy(this.lookTo); this.look.y += 0.35; this.cam.lookAt(this.look); this.bind(); progress(1); this.last = performance.now(); this.raf = requestAnimationFrame(this.tick);
  }

  private buildEnv() {
    const s = new Scene(), add = (g: BufferGeometry, c: string, k: number, p: [number, number, number]) => { const m = new Mesh(g, new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: BackSide })); m.position.set(...p); s.add(m); return m; };
    add(new BoxGeometry(10, 6, 10), '#8a7f78', 0.95, [0, 0, 0]);
    for (const [c, k, p, d] of [['#ffffff', 11, [0, 2.8, 0.8], [5, 0.1, 1.2]], ['#ffe2bd', 4, [0, 2.8, 3.5], [8, 0.1, 1.6]], ['#ff7a5a', 1.5, [-4.8, 0, 0], [0.1, 3, 8]], ['#dfeaff', 2.6, [0, 1.2, 4.8], [7, 1.4, 0.1]]] as [string, number, [number, number, number], [number, number, number]][]) { const m = add(new BoxGeometry(...d), c, k, p); (m.material as MeshBasicMaterial).side = DoubleSide; }
    const p = new PMREMGenerator(this.r); this.scene.environment = p.fromScene(s, 0.03).texture; p.dispose(); this.scene.add(new HemisphereLight('#fff4e6', '#7a5548', 0.9));
  }

  tubMatrix(i: number) { return this.slots[i].at; }

  private buildTubs() {
    const budget = this.lite ? 6500 : 11000, m = new Matrix4(), q = new Quaternion(), e = new Euler(), one = new Vector3(1, 1, 1); let first = 0;
    for (const sec of this.shop.sections) {
      const from = first; first += sec.count; if (sec.kind === 'spouts') { for (let k = 0; k < sec.count; k++) this.tubs.push({ batch: null!, bed: [0, 0], bits: [], shown: 0, want: 0, stale: false }); continue; }
      const round = sec.kind === 'bowls', RAISE = round ? 0.054 : 0.052, deep = round ? 0.034 : 0.05, list: [BufferGeometry, Matrix4, number][] = []; let V = 0, I = 0;
      for (let k = 0; k < sec.count; k++) {
        const i = from + k; if (this.slots[i].kind === 'fountain') { this.tubs.push({ batch: null!, bed: [0, 0], bits: [], shown: 0, want: 0, stale: false }); continue; }
        const f = this.food.get(this.shop.ingredients[i].id)!, tub = this.tubMatrix(i), rand = rng(i * 97 + 5), hp = round ? new Heap('bowl', 0.15, 0.15, { ...TOPPER, floor: 0, base: 0.138, height: 0.03 }) : new Heap('rect', TW / 2 - 0.02, TD / 2 - 0.02), tri = f.tub.index!.count / 3;
        const bed = round ? new CircleGeometry(0.132, 20).rotateX(-Math.PI / 2) : new PlaneGeometry(TW - 0.026, TD - 0.026).rotateX(-Math.PI / 2), uv = bed.attributes.uv, src = f.tub.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, src.getX(0), src.getY(0)); if (round) { hp.mound(0, 0, 0.132, 0, 0.013); bed.attributes.position.setY(0, 0.012); } /* bowls are heaped over a low mound, so fewer pieces fill them */ list.push([bed, tub.clone().multiply(m.makeTranslation(0, RAISE, 0)), -1]); const bedAt: [number, number] = [I, bed.index!.count]; V += uv.count; I += bed.index!.count;
        const t: Tub = { batch: null!, bed: bedAt, bits: [], shown: 0, want: 0, stale: false }; this.tubs.push(t); const big = (round ? 1.28 : 1) * ({ sprinkles: 2.2, chia: 1.7 }[this.shop.ingredients[i].id] ?? 1), /* fine toppings come in clumps, so the clumps grow to fill the bowl */ n = clamp(Math.floor((budget * (round ? 1.45 : 1)) / tri), tri > 900 ? 8 : 14, round ? 260 : 190); let vol = 0;
        for (let j = 0; j < n && vol < (round ? 0.0026 : 0.0042); j++) { const l = hp.land(f.h.x * big, f.h.y * big, f.h.z * big, rand); vol += f.h.x * f.h.z * 4 * big ** 3 * Math.max(round ? 0.008 : 0.016, f.h.y * 1.25); e.set(l.tiltX * 1.3, l.yaw, l.tiltZ * 1.3); m.compose(new Vector3(l.x, l.y + RAISE - 0.004, l.z), q.setFromEuler(e), one.setScalar(big)); const at = tub.clone().multiply(m); list.push([f.tub, at, l.y]); t.bits.push({ g: f.tub, m: at, v0: V, i0: I, y: l.y, x: l.x, z: l.z, r: Math.min(f.h.x, f.h.z) * big * 0.95, R: Math.max(f.h.x, f.h.z) * big * 0.85 }); t.shown = t.want = t.bits.length; V += f.tub.attributes.position.count; I += f.tub.index!.count; }
      }
      const g = new Batch(V, I); for (let k = 0; k < sec.count; k++) if (this.slots[from + k].kind !== 'fountain') this.tubs[from + k].batch = g; for (const [src, mat, y] of list) g.push(src, mat, () => (y < 0 ? (round ? 0.55 : 0.3) : (round ? 0.72 : 0.55) + (round ? 0.28 : 0.45) * ease(clamp(y / deep, 0, 1)))); g.computeBoundingSphere();
      this.layTubs(g);
      for (const a of Object.values(g.attributes)) (a as { clearUpdateRanges?(): void }).clearUpdateRanges?.(); (g.index as unknown as { clearUpdateRanges(): void }).clearUpdateRanges();
      const mesh = new Mesh(g, this.foodMat); mesh.matrixAutoUpdate = false; this.scene.add(mesh);
    }
    this.buildFountains();
  }
  /** The sauce sitting in each fountain's pot, in its own colour. */
  private buildFountains() {
    const disc = new CircleGeometry(0.074, 24).rotateX(-Math.PI / 2); this.slots.forEach((s, i) => { if (s.kind !== 'fountain') return; const m = new Mesh(disc, new MeshStandardMaterial({ color: new Color(this.shop.ingredients[i].colour).multiplyScalar(0.66), roughness: 0.3, envMapIntensity: 0.7 })); m.applyMatrix4(s.at); m.position.y += 0.1225; this.scene.add(m); });
  }

  /** Tubs go down as you take food, and fill up again when you put it back. */
  private syncTubs(now = false) {
    const n = new Map<string, number>(); for (const p of this.pieces) n.set(p.id, (n.get(p.id) ?? 0) + 1);
    this.tubs.forEach((t, i) => { if (!t.batch) return; const all = t.bits.length, took = n.get(this.shop.ingredients[i].id) ?? 0; t.want = took ? Math.max(1, all - Math.max(took, Math.round((all * 0.94 * took) / MAX_EACH))) : all; if (now) while (t.shown !== t.want) this.tubBit(t); if (now && t.stale) this.tubLight(t); }); if (now) this.relayTubs(); this.dirty = 3;
  }
  private tubBit(t: Tub) { t.shown += t.want > t.shown ? 1 : -1; t.stale = true; this.relay.add(t.batch); }
  private relay = new Set<Batch>();
  /** Hand the graphics chip only the food that can be seen: a piece with two or more layers lying over all of it is left out until those are taken. */
  private layTubs(g: Batch) {
    const runs: [number, number][] = [], C = 0.005, N = 90, LAYERS = 1, put = (a: number, n: number) => { const l = runs[runs.length - 1]; if (l && l[0] + l[1] === a) l[1] += n; else runs.push([a, n]); };
    for (const t of this.tubs) if (t.batch === g) {
      const over = new Uint8Array(N * N), show: number[] = []; put(...t.bed);
      for (let i = t.shown - 1; i >= 0; i--) {
        const b = t.bits[i], cx = b.x / C + N / 2, cz = b.z / C + N / 2, R = b.R / C, r = b.r / C; let seen = over[clamp(Math.round(cz), 0, N - 1) * N + clamp(Math.round(cx), 0, N - 1)] < LAYERS;
        for (let z = Math.max(0, Math.floor(cz - R)); z <= Math.min(N - 1, Math.ceil(cz + R)); z++) for (let x = Math.max(0, Math.floor(cx - R)); x <= Math.min(N - 1, Math.ceil(cx + R)); x++) { const d = Math.hypot(x - cx, z - cz), k = z * N + x; if (d <= R && over[k] < LAYERS) seen = true; if (d <= r) over[k]++; }
        if (seen) show.push(i);
      }
      for (let j = show.length - 1; j >= 0; j--) { const b = t.bits[show[j]]; put(b.i0, b.g.index!.count); }
    }
    g.lay(runs);
  }
  /** The new top layer catches the light the old one used to block. */
  private tubLight(t: Tub) { t.stale = false; let top = 0.018; for (let i = 0; i < t.shown; i++) top = Math.max(top, t.bits[i].y); top = Math.min(0.05, top); for (let i = 0; i < t.shown; i++) { const b = t.bits[i]; t.batch.tone(b.v0, b.g.attributes.position.count, 0.55 + 0.45 * ease(clamp(b.y / top, 0, 1))); } }
  private relayTubs() { for (const g of this.relay) this.layTubs(g); this.relay.clear(); }
  private tubStep() { let on = false; for (const t of this.tubs) if (t.shown !== t.want) { for (let k = Math.ceil(Math.abs(t.want - t.shown) / 9); k > 0; k--) this.tubBit(t); on = true; } else if (t.stale) { this.tubLight(t); on = true; } this.relayTubs(); return on; }

  private buildLabels() {
    const c = document.createElement('canvas'); c.width = 2048; const x = c.getContext('2d')!, P: number[] = [], U: number[] = [], I: number[] = [], v = new Vector3(), tag = this.shop.scene.tag, cells: number[][] = []; let cx = 0, cy = 0, row = 0;
    for (const s of this.slots) { const w = s.kind === 'spouts' ? 420 : 512, h = s.kind === 'spouts' ? 304 : 150; if (cx + w > 2048 || (row && row !== h)) { cx = 0; cy += row; row = 0; } cells.push([cx, cy, w, h]); cx += w; row = h; } c.height = cy + row;
    const font = (k: number, w = 700) => (x.font = `${w} ${k}px "Onest Variable", sans-serif`); x.textBaseline = 'middle';
    this.shop.ingredients.forEach((g, i) => {
      const [cx, cy, W, H] = cells[i], s = this.slots[i], grams = `${averageGrams(g)} g`, price = money(averagePrice(this.shop, g)); x.fillStyle = '#17130f'; x.fillRect(cx, cy, W, H); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(cx + 5, cy + 5, W - 10, H - 10, s.kind === 'spouts' ? 26 : 14); x.fill();
      if (s.kind === 'spouts') {
        x.save(); x.beginPath(); x.roundRect(cx + 5, cy + 5, W - 10, 92, [26, 26, 0, 0]); x.clip(); x.fillStyle = g.colour!; x.fillRect(cx, cy, W, 72); for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(cx + 48 + k * 81, cy + 72, 41, k % 2 ? 24 : 14, 0, 0, 7); x.fill(); } x.restore(); flavour(x, g.name, g.colour!, cx + W / 2, cy + 60, 52);
        const words = g.name.split(' '), lines = words.length < 2 ? [g.name] : (() => { let best: string[] = [g.name], len = 1e9; for (let k = 1; k < words.length; k++) { const a = words.slice(0, k).join(' '), b = words.slice(k).join(' '), m = Math.max(a.length, b.length); if (m < len) { len = m; best = [a, b]; } } return best; })(); let fs = 54; do { font(fs); fs -= 2; } while (Math.max(...lines.map((l) => x.measureText(l).width)) > W - 36); x.fillStyle = '#17130f'; x.textAlign = 'center'; lines.forEach((l, k) => x.fillText(l, cx + W / 2, cy + (lines.length > 1 ? 150 + k * 50 : 172)));
        font(42, 600); x.textAlign = 'left'; x.fillText(grams, cx + 24, cy + 262); font(42); x.textAlign = 'right'; x.fillStyle = tag; x.fillText(price, cx + W - 22, cy + 262);
      } else {
        x.fillStyle = tag; x.fillRect(cx + 5, cy + 20, 9, H - 40); x.fillStyle = '#17130f'; x.textAlign = 'left'; let fs = 62; do { font(fs); fs -= 2; } while (x.measureText(g.name).width > 460); x.fillText(g.name, cx + 30, cy + 48);
        font(50, 600); x.fillText(grams, cx + 30, cy + 108); x.textAlign = 'right'; x.fillStyle = tag; font(50); x.fillText(price, cx + W - 24, cy + 108);
      }
      const k = P.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set((a * s.w) / 2, (b * s.h) / 2, 0).applyMatrix4(s.label); P.push(v.x, v.y, v.z); U.push((cx + ((a + 1) / 2) * W) / c.width, (cy + ((1 - b) / 2) * H) / c.height); } I.push(k, k + 1, k + 2, k, k + 2, k + 3);
    });
    const t = new CanvasTexture(c); t.flipY = false; t.colorSpace = SRGBColorSpace; t.anisotropy = 4; const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setIndex(I); this.scene.add(new Mesh(g, new MeshBasicMaterial({ map: t }))); this.r.initTexture(t);
  }
  private newHeap() { return new Heap('bowl', this.dish.rim, this.dish.rim, this.dish); }

  private buildBowl() {
    if (this.cup) { this.buildCup(); return; }
    const pts: Vector2[] = [new Vector2(0.001, 0), new Vector2(0.05, 0), new Vector2(0.055, -0.006), new Vector2(0.062, -0.006), new Vector2(0.066, 0.002)]; for (let i = 0; i <= 12; i++) { const y = BOWL.floor + ((BOWL.height - BOWL.floor) * i) / 12; pts.push(new Vector2(dishRadius(y, BOWL) + 0.007, y - 0.003)); }
    pts.push(new Vector2(0.1585, 0.0895), new Vector2(0.156, 0.092), new Vector2(0.152, 0.0905)); for (let i = 12; i >= 0; i--) { const y = BOWL.floor + ((BOWL.height - BOWL.floor) * i) / 12; pts.push(new Vector2(dishRadius(y, BOWL), y)); } pts.push(new Vector2(0.001, BOWL.floor)); const look = this.shop.scene.dish, sides = look.sides ?? 56, wide = look.sides ? 1 / Math.cos(Math.PI / look.sides) : 1; let lathe: BufferGeometry = new LatheGeometry(pts, sides); if (look.sides) { lathe.scale(wide, 1, wide); lathe = lathe.toNonIndexed(); lathe.computeVertexNormals(); }
    const shell = new Mesh(lathe, new MeshStandardMaterial({ color: look.out, roughness: 0.22, metalness: 0.1, envMapIntensity: 1.1, side: look.sides ? DoubleSide : 0 })), rim = new Mesh(new TorusGeometry(0.1555, 0.0018, 6, look.sides ?? 64).rotateX(Math.PI / 2).rotateY(look.sides ? Math.PI / 2 : 0).scale(wide, 1, wide).translate(0, 0.0912, 0), new MeshBasicMaterial({ color: look.rim ?? look.out }));
    this.batch = new Batch(this.lite ? 70000 : 160000, this.lite ? 240000 : 560000, true); this.bowlFood = new Mesh(this.batch, this.foodMat); this.bowlFood.frustumCulled = false; this.loose = new Batch(this.lite ? 32000 : 64000, this.lite ? 192000 : 384000, true); this.looseMesh = new Mesh(this.loose, this.foodMat); this.looseMesh.frustumCulled = false; this.looseMesh.visible = false; this.bowlFood.add(this.looseMesh);
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d')!, rand = rng(4); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 190; i++) { const r = 1.5 + rand() ** 3 * 13, a = rand() * 256, b = rand() * 256; x.fillStyle = `rgba(255,${120 + rand() * 90},40,${0.16 + rand() * 0.3})`; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 0.8; x.stroke(); }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; this.broth = new Mesh(new CircleGeometry(1, 48).rotateX(-Math.PI / 2), new MeshStandardMaterial({ map: t, roughness: 0.08, transparent: true, opacity: 0.93, envMapIntensity: 1.2 })); this.broth.visible = false;
    const fl: BufferGeometry[] = []; for (let i = 0; i < 70; i++) { const g = new SphereGeometry(1, 5, 3).scale(i % 3 === 0 ? 0.0021 : 0.0017 + rand() * 0.0022, 0.0007, i % 3 === 0 ? 0.0011 : 0.0013 + rand() * 0.0012), col = new Color(i % 3 === 0 ? '#f3e3b5' : i % 3 === 1 ? '#c01f12' : '#7d130b'), n = g.attributes.position.count; g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: n }, () => [col.r, col.g, col.b]).flat(), 3)); g.rotateY(rand() * 6); g.rotateX(rand() * 0.6 - 0.3); g.translate(i, 0, 0); fl.push(g); }
    this.flakes = new Mesh(mergeGeometries(fl), new MeshLambertMaterial({ vertexColors: true })); this.flakes.visible = false; this.flakes.frustumCulled = false;
    this.bowl.add(shell, rim, this.bowlFood, this.broth, this.flakes); this.scene.add(this.bowl); this.buildPool(5);
  }
  private buildPool(n: number) { const g = [...this.food.values()][0].near; for (let i = 0; i < n; i++) { const m = new Mesh(g, this.flyMat()); m.visible = false; this.pool.push(m); this.scene.add(m); } }
  /** A paper tub with the shop's logo on it, the yoghurt that goes in, and the stream that fills it. */
  private buildCup() {
    const D = CUP, look = this.shop.scene.dish, t = 0.0016, pts = [new Vector2(0.001, 0.0012), new Vector2(D.base - 0.004, 0.0012), new Vector2(D.base - 0.003, 0), new Vector2(D.base + t, 0), new Vector2(D.rim + t, D.height - 0.001), new Vector2(D.rim + 0.0035, D.height), new Vector2(D.rim + 0.0032, D.height + 0.0022), new Vector2(D.rim + 0.0008, D.height + 0.002), new Vector2(D.rim, D.height - 0.001), new Vector2(D.base, D.floor), new Vector2(0.001, D.floor)];
    const shell = new Mesh(new LatheGeometry(pts, 48), new MeshStandardMaterial({ color: look.out, roughness: 0.55, envMapIntensity: 1.05 }));
    this.batch = new Batch(this.lite ? 60000 : 120000, this.lite ? 200000 : 400000, true); this.bowlFood = new Mesh(this.batch, this.foodMat); this.loose = new Batch(3, 3, true); this.looseMesh = new Mesh(this.loose, this.foodMat); this.looseMesh.visible = false; this.broth = new Mesh(new BufferGeometry()); this.flakes = new Mesh(new BufferGeometry()); this.broth.visible = this.flakes.visible = false;
    this.cream = new Batch(14000, 56000, true); this.creamMesh = new Mesh(this.cream, new MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0, side: DoubleSide, envMapIntensity: 0.95 })); this.creamMesh.frustumCulled = false;
    this.stream = new Mesh(new CylinderGeometry(0.0105, 0.0095, 1, 12, 1, true).translate(0, -0.5, 0), new MeshStandardMaterial({ roughness: 0.4, envMapIntensity: 0.95 })); this.stream.visible = false; this.scene.add(this.stream);
    const bowl = new SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(0.0125, 0.005, 0.0175), stick = new BoxGeometry(0.0062, 0.0016, 0.085).translate(0, 0.0004, 0.055), colour = look.out === '#ffffff' || look.out === '#f7f5f1' ? '#f0a43a' : '#ffffff', spoonMat = new MeshStandardMaterial({ color: colour, roughness: 0.35, side: DoubleSide });
    this.spoon = new Mesh(mergeGeometries([bowl.toNonIndexed(), stick.toNonIndexed()]), spoonMat); this.spoon.rotation.set(-0.95, 0.5, 0, 'YXZ'); this.spoon.position.set(0.022, 0.079, 0.018); this.spoon.visible = false;
    this.bowl.add(shell, this.bowlFood, this.creamMesh, this.broth, this.flakes, this.spoon); this.scene.add(this.bowl); this.buildPool(20);
  }

  private fly?: MeshStandardMaterial; private flyMat() { if (!this.fly) { this.fly = this.foodMat.clone(); this.fly.vertexColors = false; } return this.fly; }

  private buildTongs() {
    if (this.cup) { const mat = new MeshStandardMaterial({ color: '#cfd4d8', metalness: 0.85, roughness: 0.28, side: DoubleSide }), a = new SphereGeometry(1, 18, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(0.03, 0.013, 0.036).toNonIndexed(), b = new CylinderGeometry(0.0035, 0.0045, 0.15, 8).rotateX(Math.PI / 2 - 0.55).translate(0, 0.041, 0.095).toNonIndexed(); this.tongs = new Group(); this.tongA = new Mesh(mergeGeometries([a, b]), mat); this.tongB = new Object3D(); this.tongs.add(this.tongA, this.tongB); this.tongs.visible = false; this.scene.add(this.tongs); return; }
    const mat = new MeshStandardMaterial({ color: '#c9ced2', metalness: 0.9, roughness: 0.28 }), arm = () => { const a = new BoxGeometry(0.012, 0.2, 0.004).translate(0, 0.14, 0), b = new BoxGeometry(0.02, 0.05, 0.004).translate(0, 0.02, 0); return new Mesh(mergeGeometries([a, b]), mat); };
    this.tongs = new Group(); this.tongA = arm(); this.tongB = arm(); this.tongA.position.z = 0.006; this.tongB.position.z = -0.006; this.tongs.add(this.tongA, this.tongB); this.tongs.visible = false; this.scene.add(this.tongs);
  }

  private buildPeople(parts: ReturnType<typeof readParts>) {
    this.hero = new Figure(parts, NEAR_FADE); this.hero.dress(settings().look); this.me.scale.setScalar(ME); this.me.add(this.hero); this.legs = this.hero.legs; for (const [i, a] of this.hero.arms.entries()) { a.rotation.set(this.cup ? 0.16 : 0.1, (i ? 1 : -1) * (this.cup ? 0.62 : 0.08), 0); }
    this.buddy = new Figure(parts); this.buddy.dress(settings().look); this.buddy.visible = false; this.buddy.scale.setScalar(0.2); this.scene.add(this.buddy);
    const people = this.shop.scene.layout.people; this.crowd = new Crowd(parts, people, this.cup, NEAR_FADE, this.SCALE_AT); this.scene.add(this.crowd);
    const off = watch(() => { this.hero.dress(settings().look); this.buddy.dress(settings().look); const l = settings().love[this.cup ? 'dessert' : 'mala']; if (l !== this.love) { this.love = l; this.placeStars(); } this.dirty = 3; }); this.abort.signal.addEventListener('abort', off);
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, gr = x.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(20,10,5,.5)'); gr.addColorStop(1, 'rgba(20,10,5,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    this.shadow = new Mesh(new PlaneGeometry(0.8, 0.8).rotateX(-Math.PI / 2).translate(0, 0.006, 0), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false })); this.me.add(this.shadow); this.scene.add(this.me); // soft shadows under everyone
    const spots = people.filter((p) => (p.pose === 'wave' || p.pose === 'stand') && p.at[1] < 0.1); for (const p of spots) { const m = new Mesh(this.shadow.geometry, this.shadow.material); m.position.set(p.at[0], 0, p.at[2]); this.scene.add(m); }
    for (const p of people) if (p.apron && p.at[1] > 0.08) { // whoever is raised to see over a counter stands on a step
      const h = p.at[1], g = new BoxGeometry(0.5, h, 0.42).toNonIndexed(), n = g.attributes.normal, col = new Float32Array(n.count * 3); for (let i = 0; i < n.count; i++) { const l = n.getY(i) > 0.5 ? 1 : Math.abs(n.getX(i)) > 0.5 ? 0.62 : 0.74; col.set([0.60 * l, 0.36 * l, 0.17 * l], i * 3); }
      g.setAttribute('color', new BufferAttribute(col, 3)); const m = new Mesh(g, new MeshBasicMaterial({ vertexColors: true })); m.position.set(p.at[0], h / 2 - 0.004, p.at[2]); m.rotation.y = p.turn; this.scene.add(m);
    }
    const u = this.cup ? 0.2 : 0.46; this.under = new Mesh(new PlaneGeometry(u, u).rotateX(-Math.PI / 2).translate(u * 0.026, 0.0015, u * 0.017), this.shadow.material); this.bowl.add(this.under);
  }

  /** Tap someone and they hop, wave and squeak hello in their own voice. */
  private poke(x: number, y: number) {
    if (!this.crowd) return false; const rc = new Raycaster(); rc.ray.copy(this.ray(x, y)); rc.far = 14; const i = this.crowd.pick(rc); if (i < 0) return false;
    if (this.crowd.poke(i)) { const pitch = PITCH[i % PITCH.length], hi = ['hiya!', 'oh hi!', 'hehe!', 'wahh!', 'boop!', 'yay!', 'helo!'][Math.floor(Math.random() * 7)]; this.sound.boing(pitch); this.sound.speak(hi, pitch, 0.9, 1.25); this.dirty = 3; } return true;
  }
  /** The server sees you off. */
  enjoy() { const text = 'Enjoy your meal!', sec = this.sound.speak(text, 1.12, 1, 0.85); if (this.crowd) this.crowd.serve = Math.max(1.5, sec); this.say('server', text, 2.3); return this.crowd && !this.reduced ? 1250 : 500; }
  private say(who: 'server' | 'me', text: string, t: number) { this.saying = { who, t }; this.ev.onSay?.({ who, text }); this.dirty = 3; }

  // ---------- your favourite ----------
  /** Little four-pointed glints that turn above the food you love most. */
  private buildStars() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, g = x.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, 'rgba(255,236,160,.75)'); g.addColorStop(0.4, 'rgba(255,214,90,.16)'); g.addColorStop(1, 'rgba(255,214,90,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); x.fillStyle = '#fffdf2'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 4.5 : 30; x.lineTo(32 + Math.sin(a) * r, 32 - Math.cos(a) * r); } x.fill();
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; this.stars = new Group(); for (let i = 0; i < 11; i++) this.stars.add(new Sprite(new SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: i ? AdditiveBlending : NormalBlending }))); for (const o of this.stars.children) o.scale.setScalar(0.0001); // unseen until the first step
    this.scene.add(this.stars); this.placeStars();
  }
  private placeStars() { const s = this.slots.find((q) => q.id === this.love); if (!this.stars) return; this.stars.visible = !!s; if (s) { this.stars.position.setFromMatrixPosition(s.at); this.stars.rotation.setFromRotationMatrix(s.at); } this.dirty = 3; }
  private starStep(dt: number) {
    const g = this.stars, s = this.slots.find((q) => q.id === this.love); if (!g || !s || !(this.view.at === 'walk' ? this.me.position.z < 1 : this.view.at === 'bay' && this.view.bay === s.bay)) return false; this.starT += dt; const still = this.reduced, spout = s.kind === 'spouts', fount = s.kind === 'fountain', w = spout || fount ? 0.07 : s.kind === 'tubs' ? 0.19 : 0.135, d = spout || fount ? 0.05 : s.kind === 'tubs' ? 0.15 : 0.12;
    g.children.forEach((o, i) => { const p = o as Sprite, life = 1.15 + (i % 4) * 0.22, k = still ? 0.5 : (this.starT / life + i * 0.37) % 1, n = still ? i : Math.floor(this.starT / life + i * 0.37), r = rng(n * 31 + i * 7 + 1), x = (r() * 2 - 1) * w, z = (r() * 2 - 1) * d; p.position.set(x, (spout ? -0.05 + r() * 0.12 : fount ? 0.2 + r() * 0.1 : 0.1 + r() * 0.03) + k * 0.05, z + (spout ? 0.06 : 0)); const q = Math.sin(k * Math.PI); p.scale.setScalar(Math.max(0.0001, q * (0.035 + r() * 0.05))); p.material.rotation = k * 0.9 - 0.45; }); return !still;
  }
  /** You got your favourite: you pop up and say so. */
  private delight(id: string) {
    const name = this.shop.ingredients.find((g) => g.id === id)!.name, lines = [`Yay! ${name}!`, `Ooh, ${name}!`, `${name}! Yum!`, 'My favourite!'], text = lines[Math.floor(Math.random() * lines.length)]; this.peek = 1.9; this.buddy.cheer(1.7); this.sound.sparkle(); this.sound.speak(text.replace(/[^a-z!]/gi, '').slice(0, 13) + '!', 1.75, 0.95, 1.1); this.say('me', text, 1.9);
  }
  private folkStep(dt: number) {
    let on = false; const still = this.reduced, close = this.view.at !== 'table'; this.idle += dt; if (this.crowd && close && (!still || this.crowd.serve > 0 || this.crowd.busy || this.idle < 0.2)) { this.crowd.step(dt, !still); on = !still || this.crowd.serve > 0 || this.crowd.busy; } if (this.me.visible) on = this.hero.live(still ? 0 : dt) || on;
    if (this.peek > 0) { this.peek = this.view.at === 'bay' ? Math.max(0, this.peek - dt) : 0; const b = this.buddy, up = still ? +(this.peek > 0) : ease(clamp(Math.min(this.peek, 1.9 - this.peek) * 5.5, 0, 1)), asp = this.w / this.hgt, far = 1.15, half = far * Math.tan((this.cam.fov * Math.PI) / 360), low = -1 + (2 * this.inset) / this.hgt; b.visible = this.peek > 0; const bounce = still ? 0 : Math.abs(Math.sin(this.peek * 9)) * 0.03, k = (half * 2 * (asp < 0.8 ? 0.2 : 0.27)) / 1.15; b.scale.setScalar(k);
      const v = new Vector3(asp < 0.8 ? -0.62 : 0.3, low, 0.5).unproject(this.cam).sub(this.cam.position).normalize().multiplyScalar(far).add(this.cam.position), q = this.cam.quaternion, lift = new Vector3(0, 1, 0).applyQuaternion(q); b.position.copy(v).addScaledVector(lift, k * (-1.2 + 0.86 * up + bounce * 3)); b.quaternion.copy(q).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI)); const raise = 1.5 + (still ? 0 : Math.sin(this.peek * 16) * 0.22); b.arms.forEach((a, i) => a.rotation.set(raise, 0, (i ? 1 : -1) * 0.2)); b.live(dt); on = true; }
    if (this.saying) { const s = this.saying; s.t -= dt; if (s.t <= 0) { this.saying = null; this.ev.onSay?.(null); } else { const v = new Vector3(); if (s.who === 'me') v.copy(this.buddy.position).addScaledVector(new Vector3(0, 1, 0).applyQuaternion(this.cam.quaternion), this.buddy.scale.y * 1.2); else if (this.crowd) { const a = this.crowd.seats[this.crowd.server]?.at ?? [3 * this.W, 0.4, -9.5]; v.set(a[0], a[1] + 1.32, a[2]); } v.project(this.cam); this.ev.onBubble?.(((v.x + 1) / 2) * this.w, ((1 - v.y) / 2) * this.hgt); } on = true; }
    return on;
  }

  // ---------- soft serve ----------
  private pourSlot() { return this.hold ? this.slots.find((s) => s.id === this.hold!.id)! : null; }
  private pours() { const n = this.pieces.filter((p) => this.ing(p.id).pour === 'yoghurt'); return n; }
  private ing(id: string) { return this.shop.ingredients.find((g) => g.id === id)!; }
  /** Hold a tap and it keeps pouring; let go and the last curl drops. */
  private pourStep(dt: number) {
    let on = false; if (this.grow < 1) { this.grow = Math.min(1, this.grow + dt / 0.3); on = true; } const c = this.cream; if (c) c.setDrawRange(0, Math.round(this.growFrom + (c.idx - this.growFrom) * (this.grow < 1 ? Math.floor(this.grow * 8) / 8 : 1)));
    const h = this.hold, st = this.stream; if (!h) { if (st?.visible) { st.visible = false; on = true; } return on; } h.t += dt; if (h.linger > 0) { h.linger -= dt; if (h.linger <= 0) this.hold = null; }
    else if (h.t > 0.11) { const s = this.pourSlot()!, near = Math.hypot(this.bowl.position.x - s.tip.x, this.bowl.position.z - s.tip.z) < 0.085 || this.reduced; h.next -= dt; if (h.next <= 0 && (near || h.t > 1.2)) { if (h.up && h.n) h.linger = 0.42; else { const was = this.pieces.length; this.ev.onPick(h.id); h.n++; if (this.pieces.length === was) h.linger = 0.35; else { h.next = 0.3; this.sound.pour(); } } } }
    if (st && this.hold) { const s = this.pourSlot()!, flow = this.grow < 1 || (h.n > 0 && !h.linger); st.visible = flow; if (flow) { const g = this.ing(h.id), end = this.bowl.localToWorld(this.landing(g.pour === 'sauce')), len = Math.max(0.01, s.tip.y - end.y), k = g.pour === 'sauce' ? 0.34 : 1.12; st.position.copy(s.tip); st.scale.set(k, len, k); (st.material as MeshStandardMaterial).color.set(g.colour!); } } return true;
  }
  /** Where the stream meets the cup right now. */
  private landing(sauce: boolean) { const t = performance.now() / 1000; if (sauce) return new Vector3(Math.sin(t * 9) * 0.03, Math.max(0.01, this.heap.top * 0.9), Math.sin(t * 3.1) * 0.028); const n = this.pours().length, p = ropeAt(clamp(n - 1 + this.grow, 0, PEAK)); return new Vector3(p.x, p.y, p.z); }
  private cream1(g: BufferGeometry, colour: string, deep: boolean) { const c = new Color(colour); this.cream!.push(g, new Matrix4(), deep ? (y) => 0.8 + 0.2 * ease(clamp(y / 0.045, 0, 1)) : () => 1, undefined, [c.r, c.g, c.b]); }
  private buildCream() {
    const c = this.cream; if (!c) return; c.clear(); this.growFrom = 0; const yo = this.pours(); yo.forEach((p, i) => { this.growFrom = c.idx; this.cream1(rope(i, i === yo.length - 1), this.ing(p.id).colour!, true); }); settle(this.heap, yo.length);
  }



  /** The shop's real logo wherever it hangs: raised letters outside, prints inside, and on the cup. */
  private buildBrand(map: Texture) {
    const rects = brandRects[this.shop.scene.files], [W, H] = rects.size, P: number[] = [], U: number[] = [], C: number[] = [], I: number[] = [], put = ([x, y, w, h]: number[], o: Vector3, right: Vector3, width: number, shade: number) => { const hw = width / 2, hh = (hw * h) / w, k = P.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(o.x + right.x * a * hw, o.y + b * hh, o.z + right.z * a * hw); U.push((x + ((a + 1) / 2) * w) / W, (y + ((1 - b) / 2) * h) / H); C.push(shade, shade, shade); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    const RIGHT: Record<string, Vector3> = { front: new Vector3(1, 0, 0), left: new Vector3(0, 0, 1), right: new Vector3(0, 0, -1) };
    for (const b of this.shop.scene.layout.brand) { const right = RIGHT[b.face], out = new Vector3(0, 1, 0).cross(right).negate(), at = new Vector3(b.at[0], b.at[1], b.at[2]); if (!b.raised) { put(rects[b.art], at, right, b.w, 1); continue; } for (let i = 0; i < 7; i++) put(rects[b.art], at.clone().addScaledVector(out, i * 0.011), right, b.w, i === 6 ? 1 : 0.16 + i * 0.03); }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setIndex(I); map.anisotropy = 4; const mat = new MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthWrite: false }); this.scene.add(new Mesh(g, mat));
    if (this.cup) { const [x, y, w, h] = rects.dark, p: number[] = [], u: number[] = [], c: number[] = [], ix: number[] = [], n = 18, wide = 0.9, r = (v: number) => CUP.base + (CUP.rim - CUP.base) * (v / CUP.height) + 0.0021, mid = 0.037, hh = ((wide * r(mid)) * h) / w / 2; for (const side of [0, Math.PI]) { const k0 = p.length / 3; for (let i = 0; i <= n; i++) for (const b of [-1, 1]) { const a = side + (i / n - 0.5) * wide, v = mid + b * hh; p.push(Math.sin(a) * r(v), v, Math.cos(a) * r(v)); u.push((x + (i / n) * w) / W, (y + ((1 - b) / 2) * h) / H); c.push(0.9, 0.9, 0.9); } for (let i = 0; i < n; i++) { const k = k0 + i * 2; ix.push(k, k + 2, k + 3, k, k + 3, k + 1); } } const q = new BufferGeometry(); q.setAttribute('position', new Float32BufferAttribute(p, 3)); q.setAttribute('uv', new Float32BufferAttribute(u, 2)); q.setAttribute('color', new Float32BufferAttribute(c, 3)); q.setIndex(ix); this.bowl.add(new Mesh(q, mat)); }
  }

  private buildDisplay() {
    const c = document.createElement('canvas'); c.width = 384; c.height = 256; this.dctx = c.getContext('2d')!; this.display = new CanvasTexture(c); this.display.colorSpace = SRGBColorSpace; this.drawDisplay('0 g', 'S$0.00');
    const m = new Mesh(new PlaneGeometry(0.39, 0.26), new MeshBasicMaterial({ map: this.display })); m.position.copy(this.ck(3.5, 1.183, -(8.82 - 0.0175))); m.rotation.set(-0.2, this.CKTURN, 0, 'YXZ'); this.scene.add(m);
  }
  private drawDisplay(a: string, b: string) { const x = this.dctx; x.fillStyle = '#0b1410'; x.fillRect(0, 0, 384, 256); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#8dffb0'; x.font = '700 62px "Onest Variable", sans-serif'; x.fillText(a, 192, 88); x.fillStyle = '#ffd35c'; x.font = '700 52px "Onest Variable", sans-serif'; x.fillText(b, 192, 178); this.display.needsUpdate = true; }

  private buildSteam() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new CanvasTexture(c);
    for (let i = 0; i < 7; i++) { const s = new Sprite(new SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0, blending: NormalBlending })); s.visible = false; this.steam.push(s); this.scene.add(s); }
  }

  // ---------- food ----------
  /** Replace the bowl's contents at once, e.g. when opening a recipe. */
  setItems(items: Record<string, number>) {
    for (const f of this.flights) { f.mesh.visible = false; this.pool.push(f.mesh); } this.flights = []; this.tongs.visible = false; this.pieces = [];
    this.grow = 1; const ids = this.shop.ingredients.flatMap((i) => Array.from({ length: items[i.id] ?? 0 }, () => i.id)).sort((a, b) => this.bulk(b) - this.bulk(a)); for (const id of ids) this.pieces.push({ id, seed: this.seed++, land: null! }); this.rebuild();
  }
  private bulk(id: string) { const h = this.food.get(id)?.h; return h ? h.x * h.y * h.z : this.ing(id).pour === 'sauce' ? 0 : 1; }
  private landPiece(p: Piece) { const { h } = this.food.get(p.id)!, r = rng(p.seed * 131), n = this.ing(p.id).bits ?? 1; p.land = this.heap.land(h.x, h.y, h.z, r); p.more = Array.from({ length: n - 1 }, () => this.heap.land(h.x, h.y, h.z, r)); }
  private mat4(l: Landing) { return new Matrix4().compose(new Vector3(l.x, l.y, l.z), new Quaternion().setFromEuler(new Euler(l.tiltX, l.yaw, l.tiltZ)), new Vector3(1, 1, 1)); }
  private readonly shade = (y: number) => (this.cup ? 0.8 : 0.5) + (this.cup ? 0.2 : 0.5) * ease(clamp((y - 0.01) / Math.max(0.05, this.heap.top * 0.8), 0, 1));
  private readonly floor = (r: number) => dishFloor(Math.min(r, this.dish.rim), this.dish) + 0.0015;
  private commit(p: Piece) { p.at = this.batch.verts; p.i0 = this.batch.idx; if (!this.batch.push(this.food.get(p.id)!.near, this.mat4(p.land), this.shade, this.floor)) p.at = undefined; for (const l of p.more ?? []) this.batch.push(this.food.get(p.id)!.near, this.mat4(l), this.shade, this.floor); }
  /** Swap one raw piece for its cooked self, in place. */
  private cookPiece(p: Piece) {
    if (p.at === undefined) return; const raw = this.food.get(p.id)!.near; if (NOODLES[p.id]) { this.batch.show(p.i0!, raw, p.at, false); return; }
    const fry = this.fried.includes(p.id), d = fry ? { fried: true } : BOILED[p.id] ?? {}, m = this.mat4(p.land); if (d.scale) m.scale(new Vector3(...d.scale)); let g = raw; if (fry) { g = this.crispy.get(p.id) ?? crisp(raw, p.id); this.crispy.set(p.id, g); }
    this.batch.write(p.at, g, m, this.shade, fry ? 0.2 : 1 - Math.min(0.98, d.brown ?? 0) / 2, this.floor, d.tint); if (fry) { this.batch.show(p.i0!, raw, p.at, true); this.bump = 0.7; this.sound.drop(0.3); }
  }
  private rebuild() { this.syncTubs(this.view.at !== 'bay'); this.fill(); }
  /** Work out where everything rests, from the bottom up. Yoghurt always goes in first. */
  private fill(air?: Set<Piece>) {
    this.heap = this.newHeap(); this.batch.clear(); this.buildCream(); for (const p of this.pieces) { const pour = this.ing(p.id).pour; if (pour === 'yoghurt') continue; if (pour) { this.growFrom = this.cream!.idx; this.cream1(drizzle(this.heap, p.seed), this.ing(p.id).colour!, false); continue; } this.landPiece(p); if (!air?.has(p)) this.commit(p); } this.dirty = 3;
  }

  add(id: string) {
    const i = this.shop.ingredients.findIndex((g) => g.id === id), g = this.shop.ingredients[i], spot = this.tubs[i], loved = id === this.love && this.view.at === 'bay'; if (loved) this.delight(id);
    const p: Piece = { id, seed: this.seed++, land: null! };
    if (g.pour) { // pours rebuild the cup: yoghurt slides in under the toppings, sauce runs over them
      this.pieces.push(p); const air = new Set(this.flights.map((f) => f.piece)); this.fill(air); const yo = this.pours(); if (g.pour === 'yoghurt' && yo.length && yo[yo.length - 1] === p && this.pieces.every((q) => this.ing(q.id).pour === 'yoghurt')) this.grow = this.reduced || !this.hold ? 1 : 0; else if (g.pour === 'sauce') this.grow = this.reduced || !this.hold ? 1 : 0; if (!this.hold) { this.bump = 0.8; this.sound.drop(0.3); } return;
    }
    const top = spot.bits[Math.max(0, spot.shown - 1)]; this.landPiece(p); this.pieces.push(p); this.syncTubs(); if (spot.shown > spot.want) this.tubBit(spot);
    if (!this.pool.length || this.reduced || this.view.at !== 'bay' || this.view.bay !== this.slots[i].bay) { this.commit(p); this.bump = 1; this.sound.drop(0.4); return; }
    for (const f of this.flights) f.tongs = false; [p.land, ...(p.more ?? [])].forEach((land, k) => { const mesh = this.pool.pop(); if (!mesh) return; const m = top.m.clone(), from = new Vector3(), q0 = new Quaternion(); m.decompose(from, q0, new Vector3()); if (this.cup) from.add(new Vector3(Math.sin(k * 2.4) * 0.011 * Math.min(1, k), 0.012 + k * 0.004, Math.cos(k * 2.4) * 0.011 * Math.min(1, k))); mesh.geometry = this.food.get(id)!.near; mesh.position.copy(from); mesh.quaternion.copy(q0); mesh.scale.setScalar(1); mesh.visible = true; this.flights.push({ mesh, piece: p, land, lead: k === 0, from, q0, t: -k * 0.02, tongs: k === 0 }); }); this.sound.pick();
  }
  remove(id: string) { for (let i = this.pieces.length - 1; i >= 0; i--) if (this.pieces[i].id === id) { this.flights = this.flights.filter((q) => { if (q.piece !== this.pieces[i]) return true; q.mesh.visible = false; this.pool.push(q.mesh); return false; }); this.pieces.splice(i, 1); this.syncTubs(); const keep = this.flights; this.rebuildExcept(keep); this.sound.remove(); return; } }
  private rebuildExcept(fl: Flight[]) { const air = new Set(fl.map((f) => f.piece)); for (const f of fl) f.land = null!; this.fill(air); for (const f of fl) f.land = f.lead ? f.piece.land : f.piece.more?.[fl.filter((q) => q.piece === f.piece).indexOf(f) - 1] ?? f.piece.land; }

  /** Cook the bowl for the table. `null` goes back to raw ingredients. */
  cook(soup: Choice | null, as: CookAs = { spice: 0, spicy: false, fried: [] }) {
    if (this.cup) { if (this.spoon) this.spoon.visible = !!soup; this.dirty = 3; return; }
    this.bowlFood.position.y = 0; this.pour = this.rain = this.cookT = 1; this.todo = []; this.spools = []; this.looseMesh.visible = false; this.loose.clear(); const dry = !!soup?.dry; this.broth.visible = !!soup && !dry; this.flakes.visible = !!soup && as.spicy; this.foodMat.color.set('#ffffff'); this.dirty = 3;
    if (this.cooked) { this.cooked = false; this.rebuild(); } if (!soup) return; this.cooked = true; this.fried = as.fried; this.glaze.set(soup.glaze ?? '#ffffff').lerp(new Color('#e8855c'), as.spicy ? as.spice * (dry ? 0.09 : 0.04) : 0);
    if (!dry) { const y = clamp(this.heap.top * 0.64, 0.045, 0.076); this.brothY = y; const P = this.batch.attributes.position.array; this.foodTop = 0.01; for (let i = 0; i < this.batch.verts; i++) if (P[i * 3 + 1] > this.foodTop) this.foodTop = P[i * 3 + 1]; this.float(y); this.broth.position.y = y; this.broth.scale.setScalar(dishRadius(y, BOWL) - 0.0005); if (!this.reduced) { this.pour = 0; this.broth.visible = false; } (this.broth.material as MeshStandardMaterial).color.set(soup.colour ?? '#b7351a').lerp(new Color('#9c1206'), as.spicy ? as.spice * 0.1 : 0); }
    // Fried food goes on last, so it sits crisp on top instead of drowning.
    const late = this.pieces.filter((p) => this.fried.includes(p.id)); if (late.length) {
      const top = new Heap('bowl', 0.15, 0.15), lift = dry ? 0 : Math.max(0, this.brothY - this.foodTop * 0.55); for (const p of this.pieces) if (!NOODLES[p.id] && !late.includes(p)) { const { h } = this.food.get(p.id)!; top.stamp(p.land, h.x, h.y, h.z); }
      top.flood(Math.max(dry ? 0 : this.brothY - lift - 0.002, this.pieces.some((p) => NOODLES[p.id]) ? 0.024 : 0)); this.heap = top; for (const p of late) this.landPiece(p);
    }
    if (this.flakes.visible) { // scatter sesame and chilli on the visible top of the food
      const g = this.flakes.geometry, p = g.attributes.position, base = (g.userData.base ??= Float32Array.from(p.array)) as Float32Array, rand = rng(12), spots: Vector3[] = [];
      for (let i = 0; i < 70; i++) { const a = rand() * 6.283, r = Math.sqrt(rand()) * 0.115, x = Math.cos(a) * r, z = Math.sin(a) * r; spots.push(new Vector3(x, Math.max(this.heap.heightAt(x, z) + 0.001, !dry ? this.broth.position.y + 0.0012 : 0), z)); }
      for (let i = 0; i < p.count; i++) { const k = Math.floor(i / (p.count / 70)), s = spots[k]; p.setXYZ(i, base[i * 3] - k + s.x, base[i * 3 + 1] + s.y, base[i * 3 + 2] + s.z); } p.needsUpdate = true; g.userData.to = Float32Array.from(p.array); if (!this.reduced) { this.rain = 0; this.flakes.visible = false; }
    }
    const per = this.flakes.geometry.index!.count / 70; this.flakes.geometry.setDrawRange(0, Math.round(70 * [0.25, 0.45, 0.72, 1][clamp(as.spice, 0, 3)]) * per);
    // Noodles are built a portion per frame while the bowl is still in the air.
    const soft = this.pieces.filter((p) => NOODLES[p.id]); if (soft.length) {
      const rest = new Heap('bowl', 0.15, 0.15); for (const p of this.pieces) if (!NOODLES[p.id]) { const { h } = this.food.get(p.id)!; rest.stamp(p.land, h.x, h.y, h.z); }
      const lift = dry ? 0 : Math.max(0, this.brothY - this.foodTop * 0.55), level = dry ? null : this.brothY - lift, reach = dry ? 0.108 : Math.min(0.122, dishRadius(this.brothY, BOWL) - 0.004), room = this.loose.maxV / soft.length;
      // Five strands per frame, so even a bowl full of noodles never holds up a frame.
      this.spools = soft.flatMap((p) => { const all = clamp(Math.floor(room / strandVerts(p.id)), 1, 26); return Array.from({ length: Math.ceil(all / 5) }, (_, c) => () => { const { h } = this.food.get(p.id)!, g = strands(p.id, { seed: p.seed + c * 7919, count: Math.min(5, all - c * 5), x: p.land.x, z: p.land.z, ceil: p.land.y + h.y * 0.8, broth: level, reach, height: (x, z) => rest.heightAt(x, z), uv: this.food.get(PLAIN)!.near.attributes.uv as never }); this.loose.push(g, new Matrix4(), (y) => 0.74 + 0.26 * ease(clamp((y - 0.008) / 0.04, 0, 1)), undefined, NOODLES[p.id].tint); }); });
    }
    this.todo = [...this.pieces.filter((p) => !late.includes(p)), ...late]; this.late = late; this.todoN = this.todo.length; this.cookT = 0; this.rest = this.reduced ? 0 : 3; if (this.reduced) { while (this.cookT < 1) this.heatStep(0.5); } this.steamT = 0; this.sound.sizzle();
  }

  weigh(min: number, max: number, a: string, b: string) { this.count = { t: -0.55, to: [a, b], min, max }; this.dirty = 3; }

  /** Change the scale's screen without weighing again. */
  show(a: string, b: string) { if (this.count) this.count.to = [a, b]; else if (this.dctx) this.drawDisplay(a, b); this.dirty = 3; }

  /** Scoops in the dessert cup. */
  setTreat(items: Record<string, number>, now = false) { const c = this.sweet; if (!c) return; this.sweets = Object.keys(items).length; if (c.set(items, now) && !now) this.sound.drop(0.15); if (now) this.placeSweet(); else this.holdSweet(); this.dirty = 3; }
  /** Where the dessert cup belongs: at the station while you fill it, then with you: in your other hand, beside the bowl, beside the scale, on the table. */
  private sweetTarget(out: Vector3) {
    const at = this.view.at, up = new Vector3(0, 1, 0); if (at === 'treat' || !this.sweets) { out.copy(CUP_SPOT).applyMatrix4(frameOf(this.shop.scene.layout.treat!)); return 1.5; }
    if (at === 'table') { out.copy(this.TABLE_AT).add(new Vector3(0.175, -0.002, -0.15)); return 0.95; }
    if (at === 'scale') { out.set(0.36 * this.W, 0, 0.08).applyAxisAngle(up, this.CKTURN).add(this.SCALE_AT); out.y = 0.952; return 1.2; }
    if (at === 'bay') { const p = this.probe, tall = this.w / this.hgt < 0.8, r = this.dish.rim * this.size, e = p.matrixWorld.elements; this.bowlTarget(out); /* also aims the probe */ out.x += e[0] * (tall ? r + 0.075 : -r - 0.07); out.y += e[1] * (tall ? r : -r) + 0.01; out.z += e[2] * (tall ? r + 0.075 : -r - 0.07); return 1.35; }
    out.set(0.45, 0.60 + this.lift, -0.27).applyAxisAngle(up, this.me.rotation.y).add(this.me.position); return 1.9;
  }
  private placeSweet() { const c = this.sweet; if (c) c.scale.setScalar(this.sweetTarget(c.position)); this.holdSweet(); }
  private sweetStep(dt: number) {
    const c = this.sweet; if (!c) return false; const to = new Vector3(), s = this.sweetTarget(to), d = c.position.distanceTo(to), ds = s - c.scale.x; if (d < 0.0005 && Math.abs(ds) < 0.002) return false;
    if (d > 3) c.position.copy(to); else c.position.lerp(to, this.view.at === 'walk' ? damp(24, dt) : damp(6.5, dt)); c.scale.setScalar(c.scale.x + ds * damp(6.5, dt)); return true;
  }
  /** The right arm reaches out when there is a dessert to carry. */
  private holdSweet() { if (this.cup || !this.hero) return; const a = this.hero.arms[1]; if (a) a.rotation.y = this.sweets ? -0.95 : 0.08; }
  // ---------- moving around ----------
  setInset(bottom: number, right: number) { if (Math.abs(bottom - this.inset) > 2 || Math.abs(right - this.insetR) > 2) { this.inset = bottom; this.insetR = right; this.applyInset(); this.dirty = 3; } }
  setView(v: View) {
    this.hold = null; this.way = []; if (v.at !== 'bay' || this.view.at !== 'bay' || v.bay !== this.view.bay) this.pan = 0;
    if (v.at === 'bay') { this.me.position.copy(this.stand(v.bay)); this.me.rotation.y = this.yaw = bayOf(this.shop, v.bay).yaw; } if (v.at === 'scale') { this.me.position.copy(this.ck(this.CKX, 0, -7.6)); this.yaw = this.CKYAW; } if (v.at === 'walk' && this.view.at !== 'walk') { const yaw = this.view.at === 'bay' ? bayOf(this.shop, this.view.bay).yaw : this.view.at === 'treat' ? this.shop.scene.layout.treat!.yaw : 0; if (this.view.at === 'bay') this.me.position.copy(this.stand(this.view.bay)); this.free(); this.me.rotation.y = this.yaw = yaw; this.pitch = 0.12; }
    if ((v.at === 'scale' || v.at === 'table') && !this.reduced) { const b = new Vector3(); const was = this.view; this.view = v; this.bowlTarget(b); this.view = was; const near = this.bowl.position.distanceTo(b) < 3.4; this.hop = { from: near ? this.bowl.position.clone() : b.clone().add(new Vector3(0, 0.5, 0)), t: 0 }; this.thud = true; } else this.hop = null;
    this.orbit = v.at === 'table' && !this.reduced ? 1 : 0; this.view = v; if (v.at === 'treat') { this.me.position.copy(this.standAtTreat()); this.me.rotation.y = this.yaw = this.shop.scene.layout.treat!.yaw; } this.holdSweet(); this.goal = null; this.next = null; this.dirty = 3; this.ev.onView(v);
  }
  /** Walk there, then move in close. */
  walkTo(v: View) {
    if (this.reduced) return this.setView(v);
    if (this.view.at !== 'walk') { if (!this.roundTheCorner(v)) return this.setView(v); this.setView({ at: 'walk' }); this.pitch = 0.2; }
    const to = v.at === 'treat' ? this.standAtTreat() : v.at === 'bay' ? this.stand(v.bay) : this.ck(this.CKX, 0, LINE_Z); this.free(); this.next = v; this.goalTime = 0; this.way = route(this.me.position, to, (x, z) => this.blocked(x, z)).map((p) => new Vector3(p.x, 0, p.z)); this.routed = this.way.length > 1; this.goal = this.way.shift() ?? to; this.dirty = 3; }
  /** Close stops along one counter glide; anything round a corner or across the shop is walked, so the camera never cuts through the island. */
  private roundTheCorner(v: View) {
    const here = this.view; if (here.at === 'treat' || (v.at === 'treat' && here.at !== 'table')) return true; if (here.at !== 'bay' && here.at !== 'scale') return false; if (v.at !== 'bay' && v.at !== 'scale') return false;
    const yawOf = (w: View) => (w.at === 'bay' ? bayOf(this.shop, w.bay).yaw : this.CKYAW), posOf = (w: View) => (w.at === 'bay' ? this.stand(w.bay) : this.ck(this.CKX, 0, -7.6));
    const turn = Math.abs(Math.atan2(Math.sin(yawOf(v) - yawOf(here)), Math.cos(yawOf(v) - yawOf(here))));
    return turn > 1.2 || posOf(v).distanceTo(posOf(here)) > 4.6;
  }
  /** Where you stand to use a section: an arm's length in front of its middle. */
  private standAtTreat() { return new Vector3(0, 0, LINE_Z).applyMatrix4(frameOf(this.shop.scene.layout.treat!)); }
  private stand(bay: number) { return new Vector3(0, 0, LINE_Z).applyMatrix4(frameOf(bayOf(this.shop, bay))); }
  setStick(x: number, y: number) { this.stick.set(x, y); if (x || y) { this.goal = null; this.next = null; } this.dirty = 3; }

  /** One step along the line: the sections of one area, then the counter. */
  private sideways(by: number) {
    if (this.view.at === 'scale') { if (by < 0) this.walkTo({ at: 'bay', bay: this.slots.at(-1)!.bay }); return; } if (this.view.at !== 'bay') return;
    // A step never leaves its area: the froyo wall and the island are walked to, not stepped into.
    const S = this.shop.sections, bay = this.view.bay + by, last = S.length - 1;
    if (bay > last && S[last].area !== 'froyo') this.walkTo({ at: 'scale' }); else if (bay < 0 || bay > last || S[bay].area !== S[this.view.bay].area) this.nudge = by * 0.22; else this.walkTo({ at: 'bay', bay });
  }

  private bind() {
    const o = { signal: this.abort.signal }, c = this.canvas;
    c.addEventListener('pointerdown', (e) => { if (this.drag) return; this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), moved: false }; c.setPointerCapture(e.pointerId); if (this.view.at === 'bay') { const id = this.hit(e.clientX, e.clientY); if (id && this.ing(id).pour && this.slots.find((s) => s.id === id)!.bay === this.view.bay) { this.hold = { id, t: 0, next: 0, n: 0, up: false, linger: 0, x: e.clientX }; this.dirty = 3; } } }, o);
    c.addEventListener('pointermove', (e) => {
      const d = this.drag; if (!d || d.id !== e.pointerId) { if (e.pointerType === 'mouse') c.style.cursor = this.hit(e.clientX, e.clientY) || this.someone(e.clientX, e.clientY) ? 'pointer' : this.view.at === 'walk' ? 'grab' : 'default'; return; }
      const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 9) { d.moved = true; if (this.hold && !this.hold.n && Math.abs(e.clientX - d.x0) > 14) this.hold = null; } if (d.moved && this.view.at === 'bay' && !this.hold) { const m = this.panMax(); if (m > 0) { const was = this.pan; this.pan = clamp(this.pan - (dx / this.w) * this.seen(), -m, m); if (Math.abs(this.pan - was) > 1e-4) { d.slid = true; this.dirty = 3; } } } if (d.moved && this.view.at === 'walk') { this.yaw -= dx * 0.005; this.pitch = clamp(this.pitch + dy * 0.003, -0.15, 0.6); this.dirty = 3; }
    }, o);
    const up = (e: PointerEvent) => { const d = this.drag; if (!d || d.id !== e.pointerId) return; this.drag = null; if (this.hold) { if (e.type === 'pointercancel' && !this.hold.n) this.hold = null; else this.hold.up = true; return; } if (e.type === 'pointercancel') return; const dx = e.clientX - d.x0; if (d.moved) { if (this.view.at === 'bay' && !d.slid && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - d.y0)) this.sideways(dx < 0 ? 1 : -1); else if (this.view.at === 'scale' && dx > 45) this.sideways(-1); return; } this.tap(e.clientX, e.clientY); };
    c.addEventListener('pointerup', up, o); c.addEventListener('pointercancel', up, o);
    addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; /* a browser shortcut, not a step */ const k = e.key.toLowerCase(), el = e.target as HTMLElement; if (el?.closest?.('dialog') || (el?.closest?.('input,textarea,select') && !(el.matches('[type=radio],[type=range]') && /^[asd]$/.test(k)))) return; if (this.view.at === 'bay' || this.view.at === 'scale') { const by = k === 'd' || k === 'arrowright' ? 1 : k === 'a' || k === 'arrowleft' ? -1 : 0; if (by) this.sideways(by); if (k === 's' || k === 'arrowdown' || k === 'escape') this.setView({ at: 'walk' }); } else if (this.view.at === 'treat') { if (k === 's' || k === 'arrowdown' || k === 'escape') this.setView({ at: 'walk' }); } else if (/^(w|a|s|d|arrow\w+)$/.test(k)) { this.keys.add(k); this.goal = this.next = null; if (k.startsWith('arrow')) e.preventDefault(); } this.dirty = 3; }, o);
    addEventListener('keyup', (e) => { if (e.key === 'Meta') this.keys.clear(); /* a Mac never says when a letter was let go under Cmd */ else this.keys.delete(e.key.toLowerCase()); }, o); addEventListener('blur', () => this.keys.clear(), o); new ResizeObserver(() => this.resize()).observe(c);
    document.addEventListener('visibilitychange', () => { cancelAnimationFrame(this.raf); if (!document.hidden && !this.dead) { this.last = performance.now(); this.dirty = 3; this.raf = requestAnimationFrame(this.tick); } }, o);
    c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.ev.onStalled?.(); }, o);
  }
  private ray(x: number, y: number) { const b = this.canvas.getBoundingClientRect(), rc = new Raycaster(); rc.setFromCamera(new Vector2(((x - b.left) / b.width) * 2 - 1, -((y - b.top) / b.height) * 2 + 1), this.cam); return rc.ray; }
  private hit(x: number, y: number): string | null {
    if (this.view.at === 'walk') return this.station(x, y) ? 'station' : null; if (this.view.at === 'treat') return this.treatAt(x, y); if (this.view.at !== 'bay') return null; const ray = this.ray(x, y), bay = this.view.bay; return this.slots.filter((s) => s.bay === bay).reverse().find((s) => pointsAt(ray, s))?.id ?? null;
  }
  private someone(x: number, y: number) { if (!this.crowd || this.view.at === 'bay') return false; const rc = new Raycaster(); rc.ray.copy(this.ray(x, y)); rc.far = 14; return this.crowd.pick(rc) >= 0; }
  private tap(x: number, y: number) {
    if (this.view.at === 'bay' && this.pieces.length && this.ray(x, y).distanceToPoint(this.bowl.position.clone().setY(this.bowl.position.y + 0.06)) < (this.cup ? 0.058 : 0.125) * this.size) return this.ev.onBowl();
    if (this.view.at === 'treat') { const id = this.treatAt(x, y); if (id) this.ev.onTreat?.(id); else this.poke(x, y); return; }
    if (this.view.at === 'bay') { const id = this.hit(x, y); if (id) this.ev.onPick(id); else this.poke(x, y); return; } if (this.poke(x, y) || this.view.at !== 'walk') return;
    const to = this.station(x, y); if (to) this.walkTo(to);
  }
  /** Which well, or the ice cream machine, is under the pointer. */
  private treatAt(x: number, y: number) { const L = this.shop.scene.layout.treat, T = this.shop.treat; if (!L || !T) return null; const r = this.ray(x, y).applyMatrix4(frameOf(L).invert()); let i = -1; return T.items.find((t) => { const cream = t.shape === 'cream', at = wellAt(cream ? -1 : i + 1); if (!cream) i++; return r.distanceToPoint(at) < (cream ? 0.3 : 0.16); })?.id ?? null; }
  /** What part of the shop is under the pointer: a chiller section or the scale. */
  private station(x: number, y: number): View | null {
    const ray = this.ray(x, y), v = new Vector3(), front = new Plane(new Vector3(0, 0, 1), FY); let best: View | null = null, near = 1e9;
    this.shop.sections.forEach((_, b) => { const f = frameOf(bayOf(this.shop, b)), r = ray.clone().applyMatrix4(f.clone().invert()); if (r.intersectPlane(front, v) && v.y > 0.05 && v.y < 2.6 && Math.abs(v.x) < 0.81) { const d = r.origin.distanceTo(v); if (d < near) { near = d; best = { at: 'bay', bay: b }; } } });
    const sweet = this.shop.scene.layout.treat; if (sweet) { const r = ray.clone().applyMatrix4(frameOf(sweet).invert()); if (r.intersectPlane(front, v) && v.y > 0.05 && v.y < 2.8 && Math.abs(v.x) < 0.9 && r.origin.distanceTo(v) < near) return { at: 'treat' }; }
    if (best) return best;
    if (ray.clone().applyMatrix4(this.CK.clone().invert()).intersectPlane(new Plane(new Vector3(0, 0, 1), 8.6), v) && v.y > 0 && v.y < 2.8 && v.x > 2.2 && v.x < 4.5) return { at: 'scale' }; return null;
  }
  private blocked(x: number, z: number) { const r = GIRTH; return Math.abs(x) > this.RX - 0.3 || z > (this.shop.scene.layout.court?.z ?? 8) || z < -(this.RD - 1.6) || this.shop.scene.layout.solid.some(([a, b, c, d]) => x > a - r && x < b + r && z > c - r && z < d + r); }

  /** Step out of anything solid to the closest clear floor, so nobody is ever stuck. */
  private free() {
    const p = this.me.position; if (!this.blocked(p.x, p.z)) return;
    for (let r = 0.05; r < 6; r += 0.05) for (let a = 0; a < 24; a++) { const x = p.x + Math.sin((a / 12) * Math.PI) * r, z = p.z + Math.cos((a / 12) * Math.PI) * r; if (!this.blocked(x, z)) { p.x = x; p.z = z; return; } }
  }

  private walk(dt: number) {
    this.free();
    const k = this.keys, has = (a: string, b: string) => (k.has(a) || k.has(b) ? 1 : 0); let x = this.stick.x + has('d', 'arrowright') - has('a', 'arrowleft'), y = this.stick.y + has('s', 'arrowdown') - has('w', 'arrowup'); const p = this.me.position; let vx = 0, vz = 0;
    if (x || y) { const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; const c = Math.cos(this.yaw), s = Math.sin(this.yaw); vx = x * c + y * s; vz = -x * s + y * c; }
    else if (this.goal) { const last = !this.way.length, dx = this.goal.x - p.x, dz = this.goal.z - p.z, d = Math.hypot(dx, dz); this.goalTime += dt; if (!last && d < (this.routed ? Math.max(0.02, 4.2 * settings().speed * dt) : 0.14)) { if (this.routed) p.set(this.goal.x, p.y, this.goal.z); /* turn on the corner itself: turning early cuts into the furniture the route went round */ this.goal = this.way.shift()!; } else if (d < 0.09 || this.goalTime > 7) { const n = this.next; this.goal = this.next = null; if (n) { this.setView(n); return true; } } else { const sp = last ? Math.min(1, d * 4 + 0.15) : 1; vx = (dx / d) * sp; vz = (dz / d) * sp; if (this.next) { let a = Math.atan2(-vx, -vz) - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); this.yaw += a * damp(1.6, dt); } } }
    const sp = Math.hypot(vx, vz); if (sp > 0.02) {
      const st = (this.next ? 4.2 : 2.35) * settings().speed * dt, nx = p.x + vx * st, nz = p.z + vz * st; const ox = p.x, oz = p.z; const free = this.routed && !!this.next; /* a planned route is already clear */ if (free || !this.blocked(nx, p.z)) p.x = nx; if (free || !this.blocked(p.x, nz)) p.z = nz; if (this.goal && !this.next && Math.hypot(p.x - ox, p.z - oz) < st * 0.1) this.goal = null;
      let a = Math.atan2(-vx, -vz) - this.me.rotation.y;  a = Math.atan2(Math.sin(a), Math.cos(a)); this.me.rotation.y += a * damp(11, dt); this.gait += dt * 8.5 * sp; if (this.gait > this.stepAt) { this.stepAt = this.gait + Math.PI; this.sound.step(); }
    }
    this.me.rotation.x += (-Math.min(1, sp) * (this.next ? 0.1 : 0.05) - this.me.rotation.x) * damp(8, dt); const amp = Math.min(1, sp) * (this.next ? 0.75 : 0.55); this.legs.forEach((g, i) => { const to = Math.sin(this.gait + i * Math.PI) * amp; g.rotation.x += (to - g.rotation.x) * damp(16, dt); }); this.waddle(Math.min(1, sp), dt); return sp > 0.02 || Math.abs(this.legs[0].rotation.x) > 0.004;
  }

  /** Blobs rock from foot to foot, and squash a little each time one lands. */
  private waddle(sp: number, dt: number) {
    this.sway += (sp - this.sway) * damp(9, dt); const b = this.hero.trunk, s = this.sway, up = Math.abs(Math.sin(this.gait)); this.lift = up * 0.035 * s; b.position.y = 0.15 + this.lift; b.rotation.z = Math.sin(this.gait) * 0.075 * s; b.rotation.y = Math.cos(this.gait) * 0.07 * s; const q = (0.5 - up) * 0.045 * s; this.hero.squash(1 - q, 1 + q * 0.6);
  }
  /** People and sparkles alone run at half rate, which nobody can see and batteries can feel. */
  private lazy = false; private lull = 0; private sway = 0; private lift = 0;

  /** Pull the camera in front of any wall between it and the player. */
  private clearView() {
    const p = this.me.position, ox = p.x, oy = 1.15, oz = p.z, c = this.camTo, dx = c.x - ox, dy = c.y - oy, dz = c.z - oz, len = Math.hypot(dx, dy, dz); let t = 1;
    for (const [x0, x1, y0, y1, z0, z1] of this.shop.scene.layout.walls) { let a = 0, b = 1; for (const [o, d, lo, hi] of [[ox, dx, x0, x1], [oy, dy, y0, y1], [oz, dz, z0, z1]]) { if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) { a = 2; break; } continue; } const u = (lo - o) / d, v = (hi - o) / d; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); } if (a <= b && a > 0) t = Math.min(t, Math.max(Math.min(1, 0.95 / len), a - 0.16 / len)); }
    if (t < 1) { c.set(ox + dx * t, oy + dy * t, oz + dz * t); c.y += Math.max(0, 1.7 - len * t) * 0.6; }
  }

  /** Pull the camera in toward what it looks at until it is inside the room, under the ceiling. */
  private inRoom() { const c = this.camTo, l = this.lookTo; let k = 1; const lim = (v: number, o: number, lo: number, hi: number) => { if (v > hi) k = Math.min(k, (hi - o) / (v - o)); if (v < lo) k = Math.min(k, (lo - o) / (v - o)); };
    lim(c.x, l.x, 0.2 - this.RX, this.RX - 0.2); lim(c.z, l.z, 0.2 - this.RD, 12); lim(c.y, l.y, 0.3, 3.15); if (k < 1) c.lerpVectors(l, c, Math.max(0.2, k));
    // and out of anything overhead, like a low ceiling fold
    const inWall = (p: Vector3) => this.shop.scene.layout.walls.some(([x0, x1, y0, y1, z0, z1]) => p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1 && p.z > z0 && p.z < z1); for (let t = 0.95; t > 0.2 && inWall(c); t -= 0.05) c.lerpVectors(l, c, t / (t + 0.05)); }
  /** How far the camera can slide either way at this stop: zero where every bowl already fits. */
  private panMax() { if (this.view.at !== 'bay' || !bayOf(this.shop, this.view.bay).gap) return 0; const vis = this.seen(); return Math.max(0, (this.span(this.view.bay) - vis * 0.92) / 2); }
  /** How wide a strip the camera shows at the counter's front edge. */
  private seen() { return 2 * this.camTo.distanceTo(this.lookTo) * Math.tan((this.fovTo * Math.PI) / 360) * (this.w / this.hgt); }
  /** How wide a stop's bowls spread, label to label. */
  private span(bay: number) { const xs = this.slots.filter((s) => s.bay === bay).map((s) => s.local.elements[12]); return xs.length ? Math.max(...xs) - Math.min(...xs) + 0.4 : 0; }
  /** Where the camera wants to be. Portrait phones step back until the whole bay fits. */
  private aim() {
    const asp = this.w / this.hgt, usable = 1 - this.inset / this.hgt, fit = (w: number, h: number, fov: number) => { const t = Math.tan((fov * Math.PI) / 360); return Math.max(w / 2 / (t * asp * (1 - this.insetR / this.w)), h / 2 / (t * usable)); };
    if (this.view.at === 'walk') { const p = this.me.position, court = this.shop.scene.layout.court, back = asp < 0.8 && !court ? clamp(p.z, 0, 3) / 3 : 0; this.fovTo = asp < 0.8 ? 62 + back * 8 : 52; /* step back outside on a tall screen so the whole sign fits */ this.followDist = asp < 0.8 ? 2.9 + back * 6.3 : 2.7; const d = this.followDist * Math.cos(this.pitch), out = !court && p.z > -0.2; this.lookTo.set(p.x - Math.sin(this.yaw) * 1.2, 1.3 + (out ? 0.67 : 0) + back * 0.22, p.z - Math.cos(this.yaw) * 1.2); this.camTo.set(p.x + Math.sin(this.yaw) * d, 1.5 + Math.sin(this.pitch) * this.followDist + (out ? 0.1 : 0), p.z + Math.cos(this.yaw) * d); if (out) { this.camTo.x = clamp(this.camTo.x, -8.4, 8.4); this.camTo.z = clamp(this.camTo.z, -8, 12.3); } if (court) { this.camTo.x = clamp(this.camTo.x, -7.5, 7.5); this.camTo.z = clamp(this.camTo.z, 1.8 - this.RD, 8.2); } else if (!out) { this.camTo.x = clamp(this.camTo.x, 0.4 - this.RX, this.RX - 0.4); this.camTo.z = clamp(this.camTo.z, 1.8 - this.RD, Math.max(1.6, p.z)); } this.camTo.y = Math.min(this.camTo.y, out ? 6.1 : court ? 3.4 : 2.75); if (!out && Math.abs(this.camTo.x) > this.RX - 2.15) this.camTo.y = Math.max(this.camTo.y, 1.8); this.clearView(); return; }
    if (this.view.at === 'bay') { const tall = asp < 0.8, where = bayOf(this.shop, this.view.bay), span = where.gap ? this.span(this.view.bay) : 0, off = tall ? 0 : 0.26 + Math.max(0, span - 1.9) * 0.3; this.fovTo = span ? (tall ? 66 : 50) : tall ? 46 : 40; const d = fit(Math.max(tall ? (this.shop.sections[this.view.bay].kind === 'spouts' && this.shop.sections[this.view.bay].count > 2 ? 1.85 : 1.4) : 1.9, tall ? span * 0.9 : span + 2 * off - 0.2), tall ? 1.8 : 1.34, this.fovTo), f = frameOf(where), low = where.isle ? GRID_Y - ISLE_Y : 0; const dir = new Vector3(0, where.isle ? (span ? (tall ? 0.9 : 0.45) : 0.62) : 0.50, 1).normalize(), c = new Vector3(off + this.pan, (tall ? 1.14 : 1.27) - low, -(FY + (where.gap ? 0.2 : 0.34))), cam = this.cam.position.clone().applyMatrix4(f.clone().invert()); this.lookTo.copy(c); this.camTo.copy(c).addScaledVector(dir, d); const go = clamp(Math.abs(cam.x - c.x), 0, 1.5); if (go < 1.49) this.camTo.z += go * 0.28; this.camTo.x += this.nudge; this.lookTo.applyMatrix4(f); this.camTo.applyMatrix4(f); this.inRoom(); return; }
    if (this.view.at === 'treat') { const tall = asp < 0.8, f = frameOf(this.shop.scene.layout.treat!); this.fovTo = tall ? 52 : 42; const c = new Vector3(0, tall ? 1.16 : 1.18, -(FY + 0.2)); this.lookTo.copy(c).applyMatrix4(f); this.camTo.copy(c).addScaledVector(new Vector3(0, 0.62, 1).normalize(), fit(tall ? 1.72 : 1.9, tall ? 1.0 : 1.22, this.fovTo)).applyMatrix4(f); this.inRoom(); return; }
    if (this.view.at === 'scale') { this.fovTo = (asp < 0.8 && this.shop.scene.layout.checkout?.tight) || 42; /* a wider lens keeps the camera in front of a post or door on tall screens */ const c = this.ck(SCALE_MID.x, SCALE_MID.y, SCALE_MID.z), d = fit(1.3, 0.78, this.fovTo); this.lookTo.copy(c); this.camTo.copy(c).addScaledVector(new Vector3(-0.1 * this.W, 0.52, 1).normalize().applyAxisAngle(new Vector3(0, 1, 0), this.CKTURN), d); return; }
    this.fovTo = 38; const c = this.TABLE_AT.clone().add(new Vector3(0, 0.05, 0)), d = this.cup ? fit(0.27, 0.27, 38) : this.sweets ? fit(0.62, 0.46, 38) : fit(0.46, 0.44, 38); if (this.sweets && !this.cup) c.add(new Vector3(0.05, 0, -0.045)); this.lookTo.copy(c); this.camTo.copy(c).addScaledVector(new Vector3(0.75, 0.82 - this.orbit * 0.3, 0.62).normalize().applyAxisAngle(new Vector3(0, 1, 0), this.orbit * 0.75), d * (1 + this.orbit * 0.18));
  }
  private bowlTarget(out: Vector3) {
    if (this.view.at === 'scale') return out.copy(this.SCALE_AT); if (this.view.at === 'table') return out.copy(this.TABLE_AT);
    if (this.view.at === 'bay') { const asp = this.w / this.hgt; { // sits just above the bottom panel, whatever the screen size
      const p = this.probe; p.copy(this.cam, false); p.fov = this.fovTo; p.position.copy(this.camTo); p.lookAt(this.lookTo); p.updateProjectionMatrix(); p.updateMatrixWorld(); const far = this.camTo.distanceTo(this.lookTo) - 0.85, pour = this.hold && this.pourSlot(); if (pour) { const at = this.landing(this.ing(this.hold!.id).pour === 'sauce').multiplyScalar(this.size); return out.set(pour.tip.x - at.x, pour.tip.y - (SPOUT_Y - GRID_Y), pour.tip.z - at.z); } const px = ((this.dish.rim + 0.005) * this.size / far) * (this.hgt / 2 / Math.tan((this.fovTo * Math.PI) / 360));
      return out.set(asp < 0.8 ? 0 : 0.67, -1 + (2 * (this.inset + px * (asp > 0.5 ? 0.5 : 0.62))) / this.hgt, 0.5).unproject(p).sub(p.position).normalize().multiplyScalar(far).add(p.position); }
    }
    return out.set(0, (this.cup ? 0.585 : 0.60) + this.lift, this.cup ? -0.36 : -0.50).applyAxisAngle(new Vector3(0, 1, 0), this.me.rotation.y).add(this.me.position);
  }

  private resize() { const b = this.canvas.getBoundingClientRect(); this.w = Math.max(1, b.width); this.hgt = Math.max(1, b.height); this.r.setPixelRatio(this.dpr); this.r.setSize(this.w, this.hgt, false); this.cam.aspect = this.w / this.hgt; this.applyInset(); this.dirty = 3; }
  /** Keep the subject centred in the part of the screen not covered by the bottom panel. */
  private applyInset() { if (this.inset || this.insetR) this.cam.setViewOffset(this.w, this.hgt, this.insetR / 2, this.inset / 2, this.w, this.hgt); else this.cam.clearViewOffset(); this.cam.updateProjectionMatrix(); }

  private tick = (now: number) => {
    if (this.dead) return; this.raf = requestAnimationFrame(this.tick); const raw = now - this.last; this.last = now; const dt = Math.min(0.05, raw / 1000); let busy = this.drag?.moved ?? false;
    if (this.view.at === 'walk') busy = this.walk(dt) || busy;
    this.aim(); const k = this.snap ? 1 : damp(this.view.at === 'walk' ? (this.me.position.z > 2.5 ? 1.9 : 7) : 5.2, dt), gap = this.cam.position.distanceTo(this.camTo) + this.look.distanceTo(this.lookTo) + Math.abs(this.cam.fov - this.fovTo) * 0.02; if (gap > 0.0008) { this.cam.position.lerp(this.camTo, k); this.look.lerp(this.lookTo, k); const f = this.cam.fov + (this.fovTo - this.cam.fov) * k; if (Math.abs(f - this.cam.fov) > 1e-4) { this.cam.fov = f; this.cam.updateProjectionMatrix(); } this.cam.lookAt(this.look); this.cam.updateMatrixWorld(); busy = true; } this.snap = false;
    this.me.visible = this.view.at === 'walk' || this.cam.position.distanceTo(this.camTo) > 3.2;
    this.under.visible = this.view.at === 'scale' || this.view.at === 'table'; const bt = this.bowlTarget(new Vector3()), bd = this.bowl.position.distanceTo(bt); if (this.hop) { const h = this.hop; h.t = Math.min(1, h.t + dt / 0.62); const e = ease(h.t); this.bowl.position.lerpVectors(h.from, bt, e); this.bowl.position.y += Math.sin(Math.PI * e) * 0.17; this.bowl.rotation.z = Math.sin(Math.PI * e) * -0.12; busy = true; if (h.t >= 1) { this.hop = null; this.bowl.rotation.z = 0; if (this.thud) { this.bump = 1.5; this.sound.drop(1); } } } else if (bd > 0.0005) { this.bowl.position.lerp(bt, this.view.at === 'walk' ? damp(24, dt) : damp(this.hold ? 15 : 6.5, dt)); if (bd > 3) this.bowl.position.copy(bt); busy = true; }
    const want = this.cup ? (this.view.at === 'bay' ? (this.hold ? 1.25 : this.w / this.hgt >= 0.8 ? 2.1 : 2.5) : this.view.at === 'scale' ? 1.35 : 1) : this.view.at === 'bay' ? (this.w / this.hgt >= 0.8 ? 1.12 : this.w / this.hgt > 0.6 ? 1 : this.hgt < 660 ? 1.05 : 1.75) : 1; if (Math.abs(want - this.size) > 0.002) { this.size += (want - this.size) * damp(6.5, dt); this.bowl.scale.setScalar(this.size); busy = true; }
    this.bowl.visible = this.view.at !== 'treat'; if (this.sweet) { busy = this.sweet.tick(dt) || busy; busy = this.sweetStep(dt) || busy; }
    if (this.bump > 0.001) { this.bump *= Math.exp(-9 * dt); const s = Math.sin(this.bump * 9) * this.bump * 0.02; this.bowl.scale.set(1 + s, 1 - s * 1.6, 1 + s).multiplyScalar(this.size); busy = true; }
    if (Math.abs(this.nudge) > 0.002) { this.nudge *= Math.exp(-9 * dt); busy = true; } else this.nudge = 0;
    if (this.orbit > 0.001) { this.orbit *= Math.exp(-1.5 * dt); busy = true; } else this.orbit = 0;
    busy = this.pourStep(dt) || busy; busy = this.cookStep(dt) || busy; busy = this.heatStep(dt) || busy; busy = this.tubStep() || busy; busy = this.fliesStep(dt) || busy; busy = this.steamStep(dt) || busy; busy = this.countStep(dt) || busy; this.lazy = !this.lazy; this.lull += dt; if (busy || !this.lazy || this.dirty > 0) { const folk = this.folkStep(this.lull), star = this.starStep(this.lull); this.lull = 0; if (folk || star) this.dirty = Math.max(this.dirty, 1); } if (busy) this.dirty = 2; if (this.dirty <= 0) { this.acc = this.frames = 0; return; } this.dirty--; this.crowd?.look(this.cam); this.r.render(this.scene, this.cam); this.measure(raw);
  };
  private fliesStep(dt: number) {
    const held = this.flights.find((f) => f.tongs), up = new Vector3(0, 1, 0);
    for (let i = this.flights.length - 1; i >= 0; i--) {
      const f = this.flights[i]; f.t += dt / (this.cup ? 0.62 : 0.46); const end = this.bowl.localToWorld(new Vector3(f.land.x, f.land.y, f.land.z)), t = ease(clamp(f.t, 0, 1)); f.mesh.scale.setScalar(1 + (this.size - 1) * t);
      if (this.cup) { // the spoon stops over the cup and tips: the toppings fall in, the spoon never goes inside
        const over = this.bowl.localToWorld(new Vector3(f.land.x * 0.4, Math.max(CUP.height, f.land.y) + 0.035, f.land.z * 0.4)), c = clamp(f.t / CARRY, 0, 1), e = ease(c);
        if (f.t < CARRY) { f.mesh.position.lerpVectors(f.from, over, e); f.mesh.position.y += Math.sin(e * Math.PI) * 0.12; f.mesh.position.addScaledVector(this.toward(), Math.sin(e * Math.PI) * 0.1); }
        else { const u = clamp((f.t - CARRY) / (1 - CARRY), 0, 1); f.mesh.position.lerpVectors(over, end, u * u); }
      } else { f.mesh.position.lerpVectors(f.from, end, t); f.mesh.position.y += Math.sin(t * Math.PI) * 0.16; f.mesh.position.addScaledVector(this.toward(), Math.sin(t * Math.PI) * 0.12); } f.mesh.quaternion.slerpQuaternions(f.q0, new Quaternion().setFromEuler(new Euler(f.land.tiltX, f.land.yaw, f.land.tiltZ)), t);
      if (f.t >= 1) { f.mesh.visible = false; this.pool.push(f.mesh); this.flights.splice(i, 1); if (f.lead) { this.commit(f.piece); for (let j = this.flights.length - 1; j >= 0; j--) if (this.flights[j].piece === f.piece) { const q = this.flights[j]; q.mesh.visible = false; this.pool.push(q.mesh); this.flights.splice(j, 1); if (j < i) i--; } this.bump = 1; this.sound.drop(clamp(this.bulk(f.piece.id) * 1e4, 0, 1)); } }
    }
    if (held) { const h = this.food.get(held.piece.id)!.h; this.tongT = 1; this.tongs.visible = true; this.tongs.position.copy(held.mesh.position).addScaledVector(up, -0.004); if (this.cup) { const tip = clamp((held.t - CARRY + 0.08) / 0.3, 0, 1); if (held.t > CARRY) this.tongs.position.copy(this.bowl.localToWorld(new Vector3(held.land.x * 0.4, Math.max(CUP.height, held.land.y) + 0.035, held.land.z * 0.4))); this.tongs.position.y += tip * 0.01 - (held.t > CARRY ? 0.012 : 0.008); this.tongs.rotation.set(0.05, this.toYaw() + 0.35, ease(tip) * 1.9); return true; } this.tongs.rotation.set(0.5, 0, 0); const open = held.t > 0.9 ? 0.2 : 0.07; void h; this.tongA.rotation.x = open; this.tongB.rotation.x = -open; } else if (this.tongT > 0) { this.tongT -= dt * 4.5; this.tongs.position.y += dt * 0.9; this.tongs.position.addScaledVector(this.toward(), dt * 0.5); if (this.tongT <= 0) this.tongs.visible = false; return true; }
    return this.flights.length > 0;
  }
  /** Out from the counter you are standing at, toward you. */
  private toYaw() { return this.view.at === 'bay' ? bayOf(this.shop, this.view.bay).yaw : 0; }
  private toward() { const y = this.view.at === 'bay' ? bayOf(this.shop, this.view.bay).yaw : 0; return new Vector3(Math.sin(y), 0, Math.cos(y)); }
  private brothY = 0; private foodTop = 0;
  /** A few light pieces float up with the broth instead of vanishing under it. */
  private float(y: number) { this.bowlFood.position.y = Math.max(0, y - this.foodTop * 0.55); }
  /** Broth rises round the food, then sesame and chilli fall on top. */
  private cookStep(dt: number) {
    let on = false;
    if (this.pour < 1 && !this.hop) { this.pour = Math.min(1, this.pour + dt / 1.1); const y = 0.012 + (this.brothY - 0.012) * ease(this.pour); this.broth.visible = true; this.float(y); this.broth.position.y = y; this.broth.scale.setScalar(dishRadius(y, BOWL) - 0.0005); this.broth.rotation.y = (1 - this.pour) * 2.2; on = true; }
    if (this.rain < 1 && this.pour > 0.75 && !this.hop) { this.rain = Math.min(1, this.rain + dt / 0.85); const g = this.flakes.geometry, p = g.attributes.position, to = g.userData.to as Float32Array, per = p.count / 70; this.flakes.visible = true; for (let i = 0; i < p.count; i++) { const k = Math.floor(i / per), t = clamp(this.rain * 1.9 - (k % 23) / 25, 0, 1); p.setY(i, to[i * 3 + 1] + (1 - t * t) * 0.34); } p.needsUpdate = true; on = true; }
    return on;
  }
  /** Colour creeps across the food piece by piece, and the noodle block loosens and spreads out. */
  private heatStep(dt: number) {
    if (this.spools.length && this.rest > 0) { this.rest--; return true; }
    if (this.spools.length) { this.spools.shift()!(); if (this.cookT >= 1) { this.looseMesh.visible = true; return true; } } if (this.cookT >= 1 || this.hop) return false; if (this.cookT === 0) for (const p of this.late) if (p.at !== undefined) this.batch.show(p.i0!, this.food.get(p.id)!.near, p.at, false); this.cookT = Math.min(1, this.cookT + dt / 1.7); const k = this.cookT; if (k === 1) while (this.spools.length) this.spools.shift()!();
    for (let due = Math.ceil(this.todoN * (1 - Math.min(1, k / 0.92))); this.todo.length > due; ) this.cookPiece(this.todo.shift()!);
    this.foodMat.color.set('#ffffff').lerp(this.glaze, ease(k)); if (this.loose.idx && k > 0.12) { this.looseMesh.visible = true; const e = 1 - (1 - (k - 0.12) / 0.88) ** 3; this.looseMesh.scale.set(0.3 + 0.7 * e, 1, 0.3 + 0.7 * e); this.looseMesh.rotation.y = (1 - e) * -1.1; } return true;
  }
  private steamStep(dt: number) {
    const on = !this.cup && this.view.at === 'table' && this.steamT < 22 && !this.reduced && !(this.dpr < 1.05 && this.lite); if (!on) { let was = false; for (const s of this.steam) if (s.visible) { s.visible = false; was = true; } return was; } this.steamT += dt; const fade = clamp((22 - this.steamT) / 3, 0, 1) * clamp(this.steamT, 0, 1);
    this.steam.forEach((s, i) => { const t = (this.steamT * 0.28 + i / 7) % 1, a = i * 2.4; s.visible = true; s.position.set(this.bowl.position.x + Math.cos(a) * 0.05 + Math.sin(t * 4 + i) * 0.02, this.bowl.position.y + 0.1 + t * 0.26, this.bowl.position.z + Math.sin(a) * 0.05); s.scale.setScalar(0.09 + t * 0.16); s.material.opacity = Math.sin(t * Math.PI) * 0.3 * fade; }); return true;
  }
  private countStep(dt: number) { const c = this.count; if (!c) return false; const was = Math.floor(Math.max(0, c.t) * 16); c.t += dt / 1.1; if (c.t >= 1) { this.drawDisplay(...c.to!); this.count = null; this.sound.beep(); return true; } const k = Math.floor(Math.max(0, c.t) * 16); if (k !== was && c.t > 0) { const e = 1 - (1 - c.t) ** 3; this.drawDisplay(`${Math.round(((c.min + c.max) / 2) * e)} g`, '· · ·'); } return true; }

  /** Watch real frame times and trade a little sharpness for smoothness if needed. */
  private measure(ms: number) {
    const s = this.stats; s.frames++; s.calls = this.r.info.render.calls; s.tris = this.r.info.render.triangles; if (ms < 1000) { s.worst = Math.max(s.worst, ms); if (ms > 50) s.over50++; if (ms > 34) s.over33++; if (s.times.length < 20000) s.times.push(ms); }
    if (this.lockDpr || ms > 250) return; this.acc += ms; if (++this.frames < 40) return; const avg = this.acc / this.frames; this.acc = this.frames = 0;
    if (this.before && avg > this.before * 0.92) { this.dpr = Math.min(this.dpr / 0.8, Math.min(devicePixelRatio, 2)); this.lockDpr = true; this.resize(); return; } this.before = 0;
    if (avg > 20) { if (++this.slow >= 2 && this.dpr > 1) { this.before = avg; this.slow = 0; this.dpr = Math.max(1, this.dpr * 0.8); this.resize(); } } else this.slow = 0;
  }
  resetStats() { Object.assign(this.stats, { frames: 0, worst: 0, over50: 0, over33: 0, times: [] }); }
  get where() { return this.view.at; }
  get pixelRatio() { return this.dpr; }

  dispose() { this.dead = true; this.sound.close(); cancelAnimationFrame(this.raf); this.abort.abort(); this.scene.traverse((o) => { const m = o as Mesh; m.geometry?.dispose?.(); const mt = m.material as Material | undefined; if (mt) { for (const v of Object.values(mt)) if (v instanceof Texture) v.dispose(); mt.dispose(); } }); this.scene.environment?.dispose(); this.r.dispose(); }
}
