import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Shop } from '../data/types';
import { averageGrams, money, priceRange, totals, weightRange } from '../core/price';
import { extrasFor, type Draft } from '../core/recipes';
import { calm } from '../core/settings';
import { Brand } from './bits';

const two = (n: number) => String(n).padStart(2, '0');
// Written by hand: the browser's own date formatter takes a noticeable pause the first time, right as the cooking starts.
const stamp = (d: Date) => `${two(d.getDate())} ${'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[d.getMonth()]} ${d.getFullYear()}  ${two(d.getHours())}:${two(d.getMinutes())}`;

/** The finished order as a till receipt. With `checklist` each line can be ticked off at the real shop. */
export function Label({ shop, draft, rating = 0, notes = '', checklist }: { shop: Shop; draft: Draft; rating?: number; notes?: string; checklist?: boolean }) {
  const soup = shop.soups.find((s) => s.id === draft.soup), t = totals(shop, draft.items, extrasFor(shop, draft)), [done, setDone] = useState<Set<string>>(new Set()), [now] = useState(() => new Date());
  const list = shop.ingredients.filter((i) => draft.items[i.id]), spicy = soup && shop.spicySoups.includes(soup.id);
  return (
    <div className="label">
      <Brand id={shop.id} name={shop.name} paper />
      <p className="mid">{shop.outlet || shop.name}<br />{stamp(now)}</p>
      <div className="line head"><span>Item</span><span>Qty</span><span>g</span></div>
      <ul>{list.map((i) => { const way = shop.fry.includes(i.id) ? (draft.boil.includes(i.id) ? 'boiled' : 'fried') : '', row = <><span>{i.name}{way && <small>{way}</small>}</span><span>{draft.items[i.id]}</span><span>{averageGrams(i) * draft.items[i.id]}</span></>; return <li key={i.id}>{checklist ? <label className={`line${done.has(i.id) ? ' ticked' : ''}`}><input type="checkbox" checked={done.has(i.id)} onChange={() => setDone((d) => { const n = new Set(d); if (!n.delete(i.id)) n.add(i.id); return n; })} />{row}</label> : <div className="line">{row}</div>}</li>; })}</ul>
      {soup && <div className="line two-col rule"><span>{soup.name}{spicy && <small>{shop.spice[draft.spice].toLowerCase()} spice</small>}</span><span>{soup.extra ? money(soup.extra) : ''}</span></div>}
      {shop.treat && draft.treat && <div className="line two-col"><span>{shop.treat.name}<small>{shop.treat.items.filter((x) => draft.treat![x.id]).map((x) => x.name.toLowerCase()).join(', ')}</small></span><span>{money(shop.treat.price)}</span></div>}
      <div className={`line two-col${soup ? '' : ' rule'}`}><span>Price per 100 g</span><span>{money(shop.pricing.per100g)}</span></div>
      {t.minimumApplied && <div className="line two-col"><span>{shop.pricing.minGrams} g minimum applies</span><span /></div>}
      <div className="line two-col big rule"><span>Weight</span><b>{weightRange(t)}</b></div>
      <div className="line two-col big"><span>Total</span><b>{priceRange(t)}</b></div>
      {(rating > 0 || notes) && <p className="mid">{rating > 0 && <span aria-label={`${rating} out of 5`}>{'★'.repeat(rating)}{'☆'.repeat(5 - rating)} </span>}{notes}</p>}
      <p className="mid">Enjoy your meal!</p>
      <div className="bars" aria-hidden="true" />
    </div>
  );
}

/** Feeds the paper out of the slot a line at a time, the way a till printer does: a run, a pause, another run. */
export function Printer({ children, onFeed, onDone }: { children: ReactNode; onFeed(): void; onDone(): void }) {
  const box = useRef<HTMLDivElement>(null), f = useRef({ onFeed, onDone }); f.current = { onFeed, onDone };
  useEffect(() => {
    const b = box.current!, paper = b.firstElementChild as HTMLElement; let out = 0, timer = 0, n = 0; const end = () => { b.style.height = ''; b.classList.add('out'); f.current.onDone(); };
    if (calm()) { end(); return; } b.style.height = '0px'; const all = () => Math.min(paper.scrollHeight, parseFloat(getComputedStyle(b).maxHeight) || 1e4);
    const step = () => { const stop = all(); out = Math.min(stop, out + 15); b.style.height = `${out}px`; f.current.onFeed(); n++; if (out >= stop) { timer = window.setTimeout(end, 120); return; } timer = window.setTimeout(step, n % 7 === 0 ? 190 : 62); };
    timer = window.setTimeout(step, 750); return () => clearTimeout(timer);
  }, []);
  return <div className="paper" ref={box} tabIndex={0} aria-label="Receipt">{children}</div>;
}
