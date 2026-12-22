import { BoxGeometry, CircleGeometry, EdgesGeometry, Group, LineBasicMaterial, LineSegments, Plane, Vector3 } from 'three';
import { averagePrice, totals, type Items } from '../core/price';
import { noRoom, type Draft } from '../core/recipes';
import { shopById } from '../data/shops';
import type { Shop } from '../data/types';
import type { View } from '../three/engine';
import { dev } from './hooks';

// The tools reach into the engine's private parts on purpose, so the engine itself carries no debug code.
type Any = any; // eslint-disable-line
export const now = { speed: 1, paused: false, ghost: false, fly: false, teleport: false, boxes: false };
const frame = () => new Promise((r) => requestAnimationFrame(r)), until = async (ok: () => boolean) => { for (let i = 0; i < 1800 && !ok(); i++) await frame(); if (!ok()) throw new Error('Timed out'); };
export const engine = (): Any => dev.shop?.engine;

// ---------- time ----------
let step = false;
/** Put our own clock in front of the engine's. Zero time still draws, so you can look round while paused. */
function clock(e: Any) {
  const tick = e.tick; let was = performance.now();
  e.tick = (t: number) => {
    const ms = Math.min(50, t - was); was = t; const go = !now.paused || step, times = go && now.speed > 1 ? now.speed : 1, each = !go ? 0 : step ? 1000 / 60 : now.speed < 1 ? ms * now.speed : ms; step = false;
    const render = e.r.render; if (!go) e.tubStep = e.heatStep = () => false;
    for (let i = 0; i < times; i++) { const last = i === times - 1; if (i) cancelAnimationFrame(e.raf); if (last) { if (times > 1) e.dirty = Math.max(e.dirty, 2); delete e.r.render; if (e.r.render !== render) e.r.render = render; } else e.r.render = () => {}; e.last = t - each; tick(t); }
    delete e.tubStep; delete e.heatStep; if (ring && e.me) ring.position.set(e.me.position.x, 0.02, e.me.position.z);
    if (now.paused || now.speed !== 1) pace(now.paused ? 0 : now.speed);
  };
}
const pace = (rate: number) => { for (const a of document.getAnimations()) if (!(a.effect as KeyframeEffect | null)?.target?.closest('#dev')) a.playbackRate = rate; };
export const setTime = (o: { speed?: number; paused?: boolean }) => { Object.assign(now, o); pace(now.paused ? 0 : now.speed); };
export const stepOne = () => { setTime({ paused: true }); step = true; };

// ---------- moving about ----------
const at = new Vector3(), held = new Set<string>(); let yaw = 0, pitch = 0, drag: { x: number; y: number; moved: boolean } | null = null, flew = 0;
function fly(e: Any) {
  if (!now.fly) { delete e.aim; e.snap = true; e.dirty = 3; return; }
  at.copy(e.cam.position); const d = e.cam.getWorldDirection(new Vector3()); yaw = Math.atan2(-d.x, -d.z); pitch = Math.asin(d.y); flew = performance.now(); held.clear();
  e.aim = () => { const t = performance.now(), m = Math.min(0.05, (t - flew) / 1000) * (held.has('shift') ? 9 : 3); flew = t; const k = (a: string, b: string) => (held.has(a) || held.has(b) ? 1 : 0), f = k('w', 'arrowup') - k('s', 'arrowdown'), s = k('d', 'arrowright') - k('a', 'arrowleft'), dir = new Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)); at.addScaledVector(dir, f * m); at.x += Math.cos(yaw) * s * m; at.z -= Math.sin(yaw) * s * m; at.y += (k('e', 'e') - k('q', 'q')) * m; e.camTo.copy(at); e.lookTo.copy(at).add(dir); e.fovTo = 55; e.snap = true; e.dirty = 2; };
}
const typing = (e: Event) => !!(e.target as HTMLElement | null)?.closest?.('dialog,input,textarea,select');
addEventListener('keydown', (e) => { if (!now.fly || !engine() || typing(e) || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.toLowerCase(); if (!/^([wasdqe]|shift|arrow\w+)$/.test(k)) return; held.add(k); e.preventDefault(); e.stopImmediatePropagation(); }, true);
addEventListener('keyup', (e) => held.delete(e.key.toLowerCase()), true); addEventListener('blur', () => held.clear());
addEventListener('pointerdown', (e) => { if (!(now.fly || now.teleport) || !(e.target instanceof HTMLCanvasElement) || !engine() || typing(e)) return; if (now.fly) e.stopImmediatePropagation(); drag = { x: e.clientX, y: e.clientY, moved: false }; }, true);
addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.moved && Math.hypot(dx, dy) < 5) return; drag.moved = true; if (!now.fly) return; drag.x = e.clientX; drag.y = e.clientY; yaw -= dx * 0.005; pitch = Math.max(-1.5, Math.min(1.5, pitch - dy * 0.005)); e.stopImmediatePropagation(); }, true);
addEventListener('pointerup', (e) => { const d = drag; drag = null; const g = engine(); if (!d || d.moved || !now.teleport || !g) return; const p = g.ray(e.clientX, e.clientY).intersectPlane(new Plane(new Vector3(0, 1, 0), 0), new Vector3()); if (!p) return; e.stopImmediatePropagation(); g.drag = null; g.hold = null; put(p.x, p.z); }, true);
const put = (x: number, z: number) => { const e = engine(); if (e.view.at !== 'walk') dev.shop!.jump({ at: 'walk' }); e.goal = e.next = null; e.way = []; e.me.position.set(x, 0, z); e.free(); e.snap = true; e.dirty = 3; };
export const entrance = () => { dev.shop!.jump({ at: 'walk' }); const e = engine(); e.yaw = e.me.rotation.y = 0; e.pitch = 0.12; put(0, e.shop.scene.layout.court?.start ?? 2); };
const ghost = (e: Any) => { if (now.ghost) e.blocked = () => false; else delete e.blocked; e.dirty = 3; };

// ---------- collision boxes ----------
let boxes: Group | null = null, ring: LineSegments | null = null;
function outline(e: Any) {
  if (boxes) { boxes.removeFromParent(); boxes.traverse((o) => { if (o instanceof LineSegments) { o.geometry.dispose(); o.material.dispose(); } }); boxes = ring = null; } e.dirty = 3; if (!now.boxes) return;
  const L = e.shop.scene.layout, g = new Group(), line = (geo: BoxGeometry | CircleGeometry, colour: string) => { const m = new LineSegments(new EdgesGeometry(geo), new LineBasicMaterial({ color: colour, depthTest: false, transparent: true, fog: false })); m.renderOrder = 999; g.add(m); return m; };
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string) => line(new BoxGeometry(x1 - x0, y1 - y0, z1 - z0), c).position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  for (const [a, b, c, d] of L.solid) box(a, b, 0, 1, c, d, '#ff2d2d'); for (const [a, b, c, d, f, h] of L.walls) box(a, b, c, d, f, h, '#2d9bff');
  box(-(e.RX - 0.3), e.RX - 0.3, 0, 0.02, -(e.RD - 1.6), L.court?.z ?? 8, '#ffe600'); ring = line(new CircleGeometry(0.26, 24).rotateX(-Math.PI / 2), '#38ff6a'); boxes = g; e.scene.add(g);
}

/** Give a freshly opened shop whatever is switched on. */
let known: Any = null;
export function attach() { const e = engine(); if (!e || e === known || !e.me?.parent || dev.shop!.phase !== 'ready') return; known = e; boxes = ring = null; clock(e); if (now.ghost) ghost(e); if (now.fly) fly(e); if (now.boxes) outline(e); }
export function toggle(k: 'ghost' | 'fly' | 'teleport' | 'boxes') { now[k] = !now[k]; const e = engine(); if (!e) return; attach(); if (k === 'ghost') ghost(e); if (k === 'fly') fly(e); if (k === 'boxes') outline(e); }

// ---------- jumping ----------
export async function open(id: string) { dev.app!.home(); await until(() => !dev.shop); await frame(); dev.app!.open(shopById(id)!, null); await until(() => !!dev.shop && dev.shop.phase !== 'loading'); await frame(); attach(); }
export const home = () => dev.app!.home();
export async function screen(which: 'me' | 'settings') { dev.app!.home(); await until(() => !dev.shop); dev.app!.menu(which); }
export async function finish() { if (!Object.keys(dev.shop!.draft.items).length) await mix(); dev.shop!.finish(); }

// ---------- the bowl ----------
const any = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];
/** A random bowl: any size, or as close as the food allows to a weight or a price. */
export function pick(shop: Shop, aim?: { grams: number } | { price: number }): Items {
  const items: Items = {}, fits = () => shop.ingredients.filter((i) => !noRoom(shop, items, i.id)); if (!aim) { for (let n = 12 + Math.floor(Math.random() * 14); n > 0; n--) { const i = any(fits()); if (!i) break; items[i.id] = (items[i.id] ?? 0) + 1; } return items; }
  const target = 'grams' in aim ? aim.grams : aim.price, one = (i: Shop['ingredients'][number]) => ('grams' in aim ? (i.min + i.max) / 2 : averagePrice(shop, i));
  for (let left = target, n = 0; n < 200; n++) { const all = fits(), under = all.filter((i) => one(i) <= left), next = under.length ? any(under) : all.sort((a, b) => one(a) - one(b))[0]; if (!next || (!under.length && one(next) - left > left)) break; items[next.id] = (items[next.id] ?? 0) + 1; left -= one(next); if (left <= 0) break; }
  return items;
}
async function serve(items: Items, more: Partial<Draft> = {}) { const s = dev.shop!, v = s.view; if (v.at === 'table') s.jump({ at: 'scale' }); s.set({ ...s.draft, ...more, items }); await frame(); await frame(); if (v.at === 'table' && Object.keys(items).length) dev.shop!.finish(); }
export const mix = () => { const { shop } = dev.shop!; const treat = shop.treat && Object.fromEntries(shop.treat.items.filter(() => Math.random() < 0.5).map((t) => [t.id, 1 + Math.floor(Math.random() * 3)])); return serve(pick(shop), { soup: any(shop.soups)?.id ?? '', spice: Math.floor(Math.random() * Math.max(1, shop.spice.length)), boil: shop.fry.filter(() => Math.random() < 0.5), treat }); };
export const fillTo = (aim: { grams: number } | { price: number }) => serve(pick(dev.shop!.shop, aim));
/** As much as the bowl takes. */
export const stuff = () => { const { shop } = dev.shop!, items: Items = {}; for (let i; (i = any(shop.ingredients.filter((g) => !noRoom(shop, items, g.id)))); ) items[i.id] = (items[i.id] ?? 0) + 1; return serve(items); };
export const empty = () => serve({}, { treat: {} });
export const restock = () => { const e = engine(); if (!e) return; for (const t of e.tubs) if (t.batch) t.want = t.bits.length; e.dirty = 3; };

// ---------- saving and loading a moment ----------
const SLOT = 'weighnow.debug';
export function snapshot() {
  const s = dev.shop; if (!s) return { shop: null }; const e = engine();
  return { shop: s.shop.id, view: s.view, phase: s.phase, draft: s.draft, weight: totals(s.shop, s.draft.items).avg, tools: { ...now }, ...(e ? { me: { x: e.me.position.x, z: e.me.position.z, turn: e.me.rotation.y, yaw: e.yaw, pitch: e.pitch }, pieces: e.pieces.map((p: Any) => [p.id, p.seed]), seed: e.seed } : {}) };
}
export const keep = () => localStorage.setItem(SLOT, JSON.stringify(snapshot()));
export const kept = () => !!localStorage.getItem(SLOT);
export async function restore() {
  const s = JSON.parse(localStorage.getItem(SLOT) ?? 'null'); if (!s) return; if (!s.shop) return home(); if (dev.shop?.shop.id !== s.shop || dev.shop?.phase !== s.phase) await open(s.shop); if (s.phase === 'failed') dev.shop!.fail('failed');
  if (dev.shop!.view.at === 'table') dev.shop!.jump({ at: 'scale' }); dev.shop!.set(s.draft); await frame(); await frame(); const e = engine();
  if (e && s.pieces) { e.pieces = s.pieces.map(([id, seed]: [string, number]) => ({ id, seed, land: null })); e.seed = s.seed; e.rebuild(); }
  if (s.view.at === 'table') dev.shop!.finish(); else dev.shop!.jump(s.view as View);
  if (e && s.me) { e.me.position.set(s.me.x, 0, s.me.z); e.me.rotation.y = s.me.turn; e.yaw = s.me.yaw; e.pitch = s.me.pitch; e.snap = true; e.dirty = 3; }
}

// ---------- starting over ----------
export const again = () => open(dev.shop!.shop.id);
export const fromTheTop = () => { sessionStorage.clear(); location.href = '/'; };
export const forget = () => { if (!confirm('Delete all saved data?')) return; for (const k of Object.keys(localStorage)) if (k.startsWith('weighnow.')) localStorage.removeItem(k); fromTheTop(); };
