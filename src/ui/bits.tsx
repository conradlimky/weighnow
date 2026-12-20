import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Shop } from '../data/types';
import { foodColour } from '../data/icons';
import { ingredientById } from '../data/shops';
import { signSize } from '../data/signs';
import { calm } from '../core/settings';
import type { Items } from '../core/price';
import { title } from './title';
import { asset } from '../assets';

const SHEETS: [string, number, string[]][] = [['', 8, Object.keys(foodColour)], ['topping', 8, 'strawberry mango blueberry kiwi banana compote mochi pinkmochi dough nata cocojelly mangopearl passionpearl brownie cookie crumble buttons milkball kunafa granola almond wafer popcandy cinnamelt macadamia grapes pistnut stickyrice chocchips coconut waferroll oreo honeystars marshmallow sourcandy redbean watermelon pineapple lychee caramelbanana strawmochi mangomochi kiwipearl strawpearl malteser soil pretzel milkdrops zebra cornflake cashew almondbits icedgems cococrunch chia walnut grapepearl chendol pocky sprinkles redvelvet'.split(' ')]];
/** Lighter inks for pictures that would vanish on the black panel. */
const DRAWN: Record<string, string> = { acai: '#94457a', acai2: '#94457a', darkchocice: '#7d4a30', darksauce: '#7d4a30', nutella: '#7d4a30', darkchoc: '#7d4a30' };
/** Picture of one ingredient, rendered from the same 3D model you pick up in the shop. Yoghurts and sauces are drawn. */
export function Food({ id }: { shop?: Shop; id: string }) {
  for (const [cls, n, ids] of SHEETS) { const i = ids.indexOf(id); if (i >= 0) return <i className={`food ${cls}`} aria-hidden="true" style={{ backgroundPosition: `${((i % n) * 100) / (n - 1)}% ${(Math.floor(i / n) * 100) / (n - 1)}%` }} />; }
  const g = ingredientById(id), c = g?.colour ?? '#ccc';
  return <i className="food drawn" aria-hidden="true" style={{ '--c': DRAWN[id] ?? c } as CSSProperties}><svg viewBox="0 0 40 40">{g?.pour === 'sauce'
    ? <><path className="edge" d="M20 5c4 7 10 12 10 19a10 10 0 0 1-20 0c0-7 6-12 10-19z" /><path className="hi" d="M15 24c0 3 1.500 5 4 5.800" /></>
    : <><path className="edge" d="M20.500 4c3.500 2.500 1.500 5.500 5 8.500 3 2.500 2.500 5 1 6.500 4 1 6.500 4 5 7.500 2.500 1.500 2.500 7-2.500 8.500-5 1.500-13 1.500-18 0-5-1.500-5-7-2.500-8.500-1.500-3.500 1-6.500 5-7.500-2.500-5 5.500-7.500 7-15z" /><path className="lo" d="M13.500 19c4 2.500 9.500 2 13-.500M8.500 26.500c6 3.200 17 3 23-.500" /></>}</svg></i>;
}
export const colourOf = (id: string) => foodColour[id] ?? ingredientById(id)?.colour ?? TOPS[id] ?? '#d9c7a8';
const TOPS: Record<string, string> = { icedgems: '#f2b9c9', cococrunch: '#4a2414', chia: '#4a4642', walnut: '#9a6634', grapepearl: '#6a2a86', chendol: '#a4cf6a', pocky: '#f2a0bd', sprinkles: '#ff8aa8', redvelvet: '#8a1a22', watermelon: '#e2384a', pineapple: '#f6cb3c', lychee: '#f1ebe0', caramelbanana: '#d99a4a', strawmochi: '#f6b4c4', mangomochi: '#fbd6b8', kiwipearl: '#8cc43a', strawpearl: '#e0222e', malteser: '#6b3a1e', soil: '#3a1f10', pretzel: '#3a1c0e', milkdrops: '#7a4628', zebra: '#e2c08a', cornflake: '#e3a33a', cashew: '#dc9a3e', almondbits: '#f0e0c0', strawberry: '#e0313a', mango: '#f8ab2b', blueberry: '#4a5596', kiwi: '#8fb63c', banana: '#f3dd8c', compote: '#8d2247', mochi: '#f7f1e6', pinkmochi: '#f5b3c4', dough: '#dcb37c', nata: '#ecefe6', cocojelly: '#f4f1e8', mangopearl: '#f5952a', passionpearl: '#eec238', brownie: '#4d2c1d', cookie: '#c98e4e', crumble: '#b8783c', buttons: '#5a3220', milkball: '#f2e2bd', kunafa: '#93a544', granola: '#a8713d', almond: '#e6c89c', wafer: '#dba45a', popcandy: '#ee6aa0', cinnamelt: '#b5753d', macadamia: '#e2c290', grapes: '#b4d35a', pistnut: '#8daa3c', stickyrice: '#f4f0e4', chocchips: '#3b1d0e', coconut: '#e8c387', waferroll: '#d9993f', oreo: '#2c1c15', honeystars: '#e3a33a', marshmallow: '#fbe6ee', sourcandy: '#ff6a5c', redbean: '#6b1a1e' };

const svg = (d: ReactNode) => <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;
export const Icons = {
  page: svg(<><path d="M6 3h9l4 4v14H6z" /><path d="M9.5 11h6M9.5 15h6" /></>),
  sound: svg(<><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" /><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.3a8 8 0 0 1 0 11.4" /></>),
  mute: svg(<><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" /><path d="m16 9.5 5 5m0-5-5 5" /></>),
  walk: svg(<><circle cx="13" cy="4.2" r="1.7" fill="currentColor" /><path d="m12.5 8-1.8 5.5 3.3 3 .8 4.5M10.7 13.5 9 17l-3 3.5M12.5 8 8.5 10 7.5 13M12.5 8l2.5 3.5 3 1" /></>),
  chiller: svg(<><path d="M4 3.5h16v17H4zM4 9.2h16M4 14.9h16" /><path d="M7.5 7.4h2M13 7.4h3.5M7.5 13h4M15 13h1.5" /></>),
  scale: svg(<><path d="M4 20.5h16L18 10H6zM3.5 6.5h17M12 6.5V10" /><path d="m12 17 2.2-3.2" /></>),
  share: svg(<><path d="M12 15V3.5M7.8 7.2 12 3.5l4.2 3.7M5 12v8.5h14V12" /></>),
  tick: svg(<path d="m4.5 12.5 5 5 10-11" />),
  gear: svg(<><path d="M10.1 5.2L10.3 2.1L13.7 2.1L13.9 5.2L15.5 5.8L17.8 3.8L20.2 6.2L18.2 8.5L18.8 10.1L21.9 10.3L21.9 13.7L18.8 13.9L18.2 15.5L20.2 17.8L17.8 20.2L15.5 18.2L13.9 18.8L13.7 21.9L10.3 21.9L10.1 18.8L8.5 18.2L6.2 20.2L3.8 17.8L5.8 15.5L5.2 13.9L2.1 13.7L2.1 10.3L5.2 10.1L5.8 8.5L3.8 6.2L6.2 3.8L8.5 5.8z" /><circle cx="12" cy="12" r="3" /></>),
  swirl: svg(<path d="M12 3c2.500 1.500.500 3.500 3 5.500 2 1.500 1 3 .500 3.500 2.500.500 3 2.500 2 4H6.500c-1-1.500-.500-3.500 2-4-1.500-3.500 3-4.500 3.500-9zM6.500 16 8 21h8l1.500-5" />),
  table: svg(<path d="M3 8h18M6 8v12M18 8v12M9 8c0-3 6-3 6 0" />),
  close: svg(<path d="m6 6 12 12M18 6 6 18" />),
};
export const Logo = () => <img src="/icon-192.png" alt="" width="46" height="46" />;

const SWIM: [id: string, angle: number, out: number, size: number][] = [['broccoli', 0, 30, 37], ['prawn', 62, 29, 38], ['beef', 124, 30, 35], ['corn', 182, 29, 33], ['lotus', 240, 29, 36], ['enoki', 302, 30, 35], ['fishball', 20, 4, 23]];
/** The name, with a pot of malatang for its O. Point at the pot to stir it. */
export function Title() {
  const { w, h, pot, letters } = title, pc = (n: number, of: number) => `${(n / of) * 100}%`, soup = useRef<HTMLSpanElement>(null);
  const stir = () => { const all = soup.current?.getAnimations({ subtree: true }).filter((a) => (a as CSSAnimation).animationName === 'swim') ?? []; const t0 = performance.now(); const f = (t: number) => { const k = Math.min(1, (t - t0) / 2400); all.forEach((a) => (a.playbackRate = 1 + 15 * (1 - k) ** 2)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  return <h1 className="title" aria-label="WeighNow" style={{ aspectRatio: `${w} / ${h}` }}>
    <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true"><g className="rim"><g className="rim-pot"><rect x={pot.x - pot.r * 1.17} y={pot.y - pot.r * 0.3} width={pot.r * 2.34} height={pot.r * 0.6} rx={pot.r * 0.28} /><circle cx={pot.x} cy={pot.y} r={pot.r} /></g>{letters.map((l, i) => <path key={i} d={l.d} style={{ '--i': i } as CSSProperties} />)}</g>{letters.map((l, i) => <path key={i} d={l.d} style={{ '--i': i } as CSSProperties} />)}</svg>
    <span className="pot" aria-hidden="true" onPointerEnter={stir} onPointerDown={stir} style={{ left: pc(pot.x - pot.r, w), top: pc(pot.y - pot.r, h), width: pc(pot.r * 2, w) }}>
      <span className="soup" ref={soup}>{SWIM.map(([id, angle, out, size], i) => <span key={id} className="lane" style={{ '--a': `${angle}deg`, '--i': i } as CSSProperties}><span style={{ left: `${50 + out}%`, width: `${size}%` }}><Food id={id} /></span></span>)}</span>
    </span>
  </h1>;
}

/** A shop's own logo, laid out like the sign over its door. */
export function Brand({ id, name, paper }: { id: string; name: string; /** Dark lettering, for white paper and steel. */ paper?: boolean }) { const [w, h] = signSize[id]; return <img className="brand" src={asset(`${paper ? 'paper' : 'sign'}-${id}.webp`)} alt={name} width={w} height={h} />; }

/** Numbers roll to their new value instead of jumping. */
export function useRolling(value: number) {
  const [shown, setShown] = useState(value), from = useRef(value), cur = useRef(value);
  useEffect(() => {
    if (calm() || document.hidden) { cur.current = value; setShown(value); return; }
    from.current = cur.current; const t0 = performance.now(); let raf = 0;
    const f = (t: number) => { const k = Math.min(1, (t - t0) / 380), e = 1 - (1 - k) ** 3; cur.current = k === 1 ? value : from.current + (value - from.current) * e; setShown(cur.current); if (k < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, [value]);
  return shown;
}

/** The bowl laid flat on a ruler: each ingredient is as wide as it is heavy. */
export function Tape({ shop, items, bare }: { shop: Shop; items: Items; bare?: boolean }) {
  const list = shop.ingredients.filter((i) => items[i.id]).map((i) => ({ i, g: ((i.min + i.max) / 2) * items[i.id] })), total = list.reduce((a, b) => a + b.g, 0);
  const max = bare ? Math.max(total, 1) : [300, 500, 800, 1200, 2000, 3000, 5000, 9000].find((m) => m >= total * 1.08) ?? total, gap = max <= 500 ? 100 : max <= 1200 ? 200 : max <= 3000 ? 500 : 1000;
  let at = 0;
  return <span className={`tape${bare ? ' bare' : ''}`}>
    <span className="cells">{list.map(({ i, g }) => { const left = (at / max) * 100, w = (g / max) * 100; at += g; return <span key={i.id} className="cell" style={{ left: `${left}%`, width: `${w}%`, background: colourOf(i.id) }} title={`${items[i.id]} × ${i.name}`}>{w > (bare ? 9 : 7) && <Food shop={shop} id={i.id} />}</span>; })}</span>
    {!bare && <span className="ticks" key={max}>{Array.from({ length: Math.floor(max / gap) + 1 }, (_, n) => n * gap).map((g) => <span key={g} style={{ left: `${(g / max) * 100}%` }}>{g}</span>)}</span>}
  </span>;
}

export function Sheet({ title, onClose, children, wide }: { title: string; onClose(): void; children: ReactNode; wide?: boolean }) {
  const ref = useCallback((d: HTMLDialogElement | null) => { if (d && !d.open) d.showModal(); }, []);
  return <dialog ref={ref} className={`sheet${wide ? ' wide' : ''}`} aria-label={title} onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}><div className="sheet-in"><div className="sheet-top"><h2>{title}</h2><button className="sq plain" aria-label="Close" onClick={(e) => e.currentTarget.closest('dialog')!.close()}>{Icons.close}</button></div>{children}</div></dialog>;
}

/** Rolls down over the menu, fills its bottom rail while the shop loads, then rolls up. */
export function Shutter({ shop, done = 0, up = false }: { shop: Shop; done?: number; up?: boolean }) {
  return <div className={`shutter${up ? ' up' : ''}`} role="status" aria-label={up ? `${shop.name} is open` : `Opening ${shop.name}`}><b><Brand id={shop.id} name="" paper /></b><i><s style={{ transform: `scaleX(${done})` }} /></i></div>;
}
