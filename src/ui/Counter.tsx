import { useEffect, useRef, type CSSProperties } from 'react';
import type { Shop } from '../data/types';
import type { Items } from '../core/price';
import { money } from '../core/price';
import { calm } from '../core/settings';
import { Food } from './bits';
import { asset } from '../assets';

// A clicked radio keeps the keyboard, which would stop Left and A from going back to the chiller.
const letGo = (e: React.MouseEvent<HTMLInputElement>) => { if (e.detail > 0) e.currentTarget.blur(); };

/** Four bowls. The chosen one simmers; dry mala gets tossed like it's in a wok. */
export function Soups({ shop, value, onPick }: { shop: Shop; value: string; onPick(id: string): void }) {
  return <fieldset><legend className="hide">Soup or dry</legend><div className={`soups${shop.soups.length > 4 ? ' many' : ''}`} style={{ '--sheet': `url(${asset(`soups-${shop.scene.files}.webp`)})`, '--n': shop.soups.length, '--cols': Math.min(4, shop.soups.length) } as CSSProperties}>{shop.soups.map((s, i) => <label key={s.id} className={s.dry ? 'wok' : ''}>
    <input type="radio" name="soup" checked={s.id === value} onChange={() => onPick(s.id)} onClick={letGo} />
    <span><span className="dish" aria-hidden="true" style={{ '--x': `${(i * 100) / (shop.soups.length - 1)}%`, '--soup': s.colour } as CSSProperties}><i className="base" />{!s.dry && <><u /><u /><u /><u /></>}<i className="tops" /><s /><s /><s /></span><b>{s.name}</b>{s.note && <small>{s.note}</small>}{s.extra > 0 && <em className="num">+{money(s.extra)}</em>}</span>
  </label>)}</div></fieldset>;
}

/** Fry or boil, for the things in this bowl that the kitchen does both ways. */
export function Ways({ shop, items, boil, onChange }: { shop: Shop; items: Items; boil: string[]; onChange(ids: string[]): void }) {
  const list = shop.ingredients.filter((i) => shop.fry.includes(i.id) && items[i.id]); if (!list.length) return null;
  return <div className="ways">{list.map((i) => { const wet = boil.includes(i.id); return <fieldset key={i.id} className={wet ? 'wet' : 'fried'}><legend className="hide">{i.name}</legend><span key={String(wet)} className="pan"><Food shop={shop} id={i.id} /></span><span className="two">{(['Fry', 'Boil'] as const).map((w) => <label key={w}><input type="radio" name={`way-${i.id}`} checked={wet === (w === 'Boil')} onClick={letGo} onChange={() => onChange(w === 'Boil' ? [...boil, i.id] : boil.filter((x) => x !== i.id))} /><span>{w}</span></label>)}</span></fieldset>; })}</div>;
}

const HEIGHT = [0.17, 0.36, 0.62, 0.9];
/** The spice scale. Fire runs along it up to the chosen point, and flares each time you press. */
export function Spice({ shop, value, off, onChange, onFlare }: { shop: Shop; value: number; off: boolean; onChange(n: number): void; onFlare(n: number): void }) {
  const last = shop.spice.length - 1, flare = useRef(0), pointed = useRef(value);
  const press = (n: number) => { flare.current = 1; onFlare(n); };
  return <div className={`spice${off ? ' off' : ''}`} style={{ '--v': value / last, '--n': value } as CSSProperties}>
    <Fire level={off ? -1 : value} last={last} flare={flare} />
    <span className="track" aria-hidden="true"><i /></span>
    <span className="marks" aria-hidden="true">{shop.spice.map((s, i) => <span key={s} className={i === value ? 'on' : i < value ? 'lit' : ''} style={{ '--p': i / last } as CSSProperties}><i /><b>{s}</b></span>)}</span>
    <span className="knob" aria-hidden="true"><Chilli /></span>
    <input type="range" min={0} max={last} step={1} value={value} disabled={off} aria-label="Spice level" aria-valuetext={shop.spice[value]} onPointerDown={() => { pointed.current = -1; }} onChange={(e) => { const n = +e.target.value; pointed.current = n; onChange(n); press(n); }} onPointerUp={(e) => { if (pointed.current < 0) press(value); e.currentTarget.blur(); }} />
  </div>;
}

/** Banded flames from scrolling noise, drawn at low resolution so it costs phones almost nothing. */
function Fire({ level, last, flare }: { level: number; last: number; flare: React.RefObject<number> }) {
  const ref = useRef<HTMLCanvasElement>(null), want = useRef(level); want.current = level;
  useEffect(() => {
    const c = ref.current!, x = c.getContext('2d')!, W = (c.width = 176), H = (c.height = 60), img = x.createImageData(W, H), px = new Uint32Array(img.data.buffer), T = 64, noise = new Float32Array(T * T); let seed = 7;
    for (let i = 0; i < T * T; i++) { seed = (seed * 16807) % 2147483647; noise[i] = seed / 2147483647; }
    const at = (u: number, v: number) => { const a = Math.floor(u), b = Math.floor(v), f = u - a, g = v - b, s = f * f * (3 - 2 * f), t = g * g * (3 - 2 * g), i = a & 63, j = (b & 63) * T, i2 = (a + 1) & 63, j2 = ((b + 1) & 63) * T; return (noise[j + i] * (1 - s) + noise[j + i2] * s) * (1 - t) + (noise[j2 + i] * (1 - s) + noise[j2 + i2] * s) * t; };
    const sparks: { x: number; y: number; vx: number; vy: number; t: number }[] = [], still = calm();
    let raf = 0, was = 0, time = 0, heat = 0, reach = 0, burst = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw); if (now - was < 30) return; const dt = Math.min(0.06, (now - was) / 1000); was = now; const L = want.current;
      if (flare.current) { burst = flare.current; flare.current = 0; if (L >= 0) for (let i = 0; i < 3 + L * 11; i++) sparks.push({ x: (0.085 + 0.83 * (L / last) * Math.random()) * W, y: 4, vx: (Math.random() - 0.5) * 26, vy: 26 + Math.random() * 22 * (L + 1), t: 1 }); }
      const k = 1 - Math.exp(-dt * 7); heat += ((L < 0 ? 0 : HEIGHT[L] ?? 1) - heat) * k; reach += ((L < 0 ? 0 : L / last) - reach) * k; burst *= Math.exp(-dt * 2.6); time += dt * (1.1 + heat * 1.5 + burst * 1.6); px.fill(0);
      const end = (0.083 + 0.834 * reach) * W, tall = heat * 0.55 * (1 + burst * 1.15);
      if (heat > 0.02) for (let i = 0; i < W; i++) {
        const left = Math.min(1, Math.max(0, (i - W * 0.035) / 9)), right = Math.min(1, Math.max(0, (end + 9 - i) / 12)), body = left * right * tall * (0.62 + 0.38 * Math.min(1, i / Math.max(1, end))); if (body <= 0.01) continue;
        const sway = (at(i * 0.05, time * 1.3) - 0.5) * 7;
        for (let j = 0; j < H; j++) {
          const v = j / H, s = sway * v * 2, n = at((i + s) * 0.135, j * 0.085 - time * 5.2) * 0.64 + at((i + s) * 0.31 + 9, j * 0.17 - time * 8.4) * 0.36, f = body * (0.35 + n * 1.35) - v; if (f <= 0) continue;
          const q = f / Math.max(0.1, body), a = Math.min(255, f * 1500) | 0; px[(H - 1 - j) * W + i] = (a << 24) | (q > 0.72 ? 0xb8f4ff : q > 0.44 ? 0x2ec8ff : q > 0.2 ? 0x1c7bff : 0x1330e0);
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.t -= dt * 1.25; p.x += (p.vx + Math.sin(time * 9 + i) * 12) * dt; p.y += p.vy * dt; if (p.t <= 0 || p.y > H) { sparks.splice(i, 1); continue; } const w = (H - 1 - (p.y | 0)) * W + (p.x | 0); if (w > W && w < px.length - 1) px[w] = px[w + 1] = px[w - W] = p.t > 0.5 ? 0xff5ad2ff : 0xff1c6bff; }
      x.putImageData(img, 0, 0); if (still && heat > 0.02) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(draw); return () => cancelAnimationFrame(raf);
  }, [last, flare]);
  return <canvas ref={ref} className="fire" aria-hidden="true" />;
}

const Chilli = () => <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M27 10c5.500 3.500 5 14-1.500 20.500C19 37 10 37.500 4 34c8-.5 12.500-4.500 14.500-11C20 18 21.500 12 27 10z" fill="#e3230f" /><path d="M27.500 13.500c2 4-.5 11-5.500 15.500" fill="none" stroke="#ff8a6a" strokeWidth="2" strokeLinecap="round" /><path d="M21.500 13.500c1.500-4 8-5.500 11-1.500-2.500-.5-3.500.5-5 2-2-1.200-4-1.400-6-.5zM28 9.500c.2-3 1.700-5 4.500-6" fill="#5fa53c" stroke="#5fa53c" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" /></svg>;
