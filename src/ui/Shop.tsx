import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { Shop as ShopData } from '../data/types';
import { averageGrams, averagePrice, money, priceRange, totals, weightRange, type Items } from '../core/price';
import { calm, change as setting, useSettings } from '../core/settings';
import { extrasFor, MAX_EACH, noRoom, toHash, type Draft, type Recipe } from '../core/recipes';
import { Engine, type View } from '../three/engine';
import { MAX_TREAT } from '../three/treat';
import { Label, Printer } from './Label';
import { Soups, Spice, Ways } from './Counter';
import { reachable, type Live } from './Guard';
import { asset } from '../assets';
import { dev } from '../dev/hooks';
declare const __PLAYTEST__: boolean;
import { Food, Icons, Logo, Sheet, Shutter, Tape, useRolling } from './bits';

const PLAIN = { id: 'none', name: '', extra: 0 };
type Phase = 'loading' | 'ready' | 'failed' | 'away';

export default function Shop({ shop, start, onLeave, onSave, onLive }: { shop: ShopData; start: Draft | null; onLeave(): void; onSave(r: Recipe): boolean; onLive(now: Live): void }) {
  const canvas = useRef<HTMLCanvasElement>(null), engine = useRef<Engine | null>(null), panel = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>('loading'), [pct, setPct] = useState(0), [view, setView] = useState<View>({ at: 'walk' });
  const [items, setItems] = useState<Items>(start?.items ?? {}), [soup, setSoup] = useState(start?.soup || shop.soup || ''), [spice, setSpice] = useState(start?.spice ?? 2), [boil, setBoil] = useState<string[]>(start?.boil ?? []), [treat, setTreat] = useState<Items>(start?.treat ?? {});
  const [sheet, setSheet] = useState<'bowl' | 'list' | 'save' | null>(null), [said, setSaid] = useState<{ text: string; n: number; id?: string } | null>(null);
  const [name, setName] = useState(start?.name ?? ''), [rating, setRating] = useState(0), [notes, setNotes] = useState(''), [saved, setSaved] = useState<'yes' | 'no' | null>(null), [shared, setShared] = useState('');
  const S = useSettings(), sound = S.sound, cup = shop.words.holds === 'cup', bubble = useRef<HTMLDivElement>(null), [speech, setSpeech] = useState<{ who: string; text: string } | null>(null), [printed, setPrinted] = useState(false);
  const itemsRef = useRef(items); itemsRef.current = items; const treatRef = useRef(treat); treatRef.current = treat;
  const scoop = useCallback((id: string, by: 1 | -1) => { const n = Math.min(MAX_TREAT, Math.max(0, (treatRef.current[id] ?? 0) + by)), next = { ...treatRef.current, [id]: n }; if (n === (treatRef.current[id] ?? 0)) return; if (!n) delete next[id]; treatRef.current = next; setTreat(next); if (by < 0) engine.current?.sound.remove(); engine.current?.setTreat(next); }, []);

  const change = useCallback((id: string, by: 1 | -1) => {
    const now = itemsRef.current[id] ?? 0, ing = shop.ingredients.find((i) => i.id === id)!;
    const full = by > 0 && noRoom(shop, itemsRef.current, id); if (full) return setSaid({ text: full, n: Date.now() });
    if (by < 0 && now <= 0) return;
    const next = { ...itemsRef.current, [id]: now + by }; if (!next[id]) delete next[id]; itemsRef.current = next; setItems(next);
    if (by > 0) engine.current?.add(id); else engine.current?.remove(id);
    const g = averageGrams(ing); setSaid({ text: by > 0 ? `${ing.name}  ${g} g  ${money(averagePrice(shop, ing))}` : `−1 ${ing.name}`, n: Date.now(), id });
  }, [shop]);

  useEffect(() => {
    let e: Engine; let gone = false;
    try { e = new Engine(canvas.current!, shop, { onView: (v) => !gone && setView(v), onPick: (id) => change(id, 1), onBowl: () => setSheet('bowl'), onTreat: (id) => scoop(id, 1), onStalled: () => !gone && setPhase('failed'), onSay: (x) => !gone && setSpeech(x), onBubble: (x, y) => { const b = bubble.current; if (!b) return; const t = `translate(${Math.round(Math.min(wide.current - 90, Math.max(90, x)))}px, ${Math.round(Math.max(112, y))}px)`; if (b.style.transform !== t) b.style.transform = t; } }); } catch { setPhase('failed'); return; }
    engine.current = e; if (import.meta.env.DEV || __PLAYTEST__) (window as unknown as { engine: Engine }).engine = e;
    e.load((k) => !gone && setPct(k)).then(() => { if (gone) return; if (Object.keys(itemsRef.current).length) e.setItems(itemsRef.current); if (Object.keys(treatRef.current).length) e.setTreat(treatRef.current, true); setPhase('ready'); }).catch((err) => { console.error(err); if (!gone) { e.dispose(); engine.current = null; void reachable().then((up) => !gone && setPhase(up ? 'failed' : 'away')); } });
    return () => { gone = true; e.dispose(); engine.current = null; };
  }, [shop, change, scoop]);
  useEffect(() => { document.querySelector('.bays [aria-current=true]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); }, [view]);
  useEffect(() => { const a = engine.current?.sound; if (a) { a.on = S.sound; a.level = S.effects; a.voices = S.voices; } }, [S.sound, S.effects, S.voices]);
  useEffect(() => { if (shop.soups.length) new Image().src = asset(`soups-${shop.scene.files}.webp`); }, [shop]);
  useEffect(() => { const p = panel.current; if (!p || phase !== 'ready') return; const set = () => { const side = innerWidth >= 800 && innerWidth > innerHeight && !p.classList.contains('rail') || p.classList.contains('cook') && innerWidth >= 800 && innerWidth > innerHeight; engine.current?.setInset(side ? 0 : p.offsetHeight, side ? p.offsetWidth : 0); }; const o = new ResizeObserver(set); o.observe(p); set(); return () => o.disconnect(); }, [phase, view.at]);
  useEffect(() => { if (!said) return; const t = setTimeout(() => setSaid(null), 1600); return () => clearTimeout(t); }, [said]);

  const [gone, setGone] = useState(false); useEffect(() => { if (phase === 'loading') return; engine.current?.sound.shutter(); const t = setTimeout(() => setGone(true), 1100); return () => clearTimeout(t); }, [phase]);
  const base = shop.soups.find((s) => s.id === soup), plain = useMemo(() => totals(shop, items), [shop, items]), full = useMemo(() => totals(shop, items, extrasFor(shop, { soup, treat })), [shop, items, soup, treat]);
  const draft: Draft = { v: 2, shop: shop.id, name, items, soup, spice, boil, ...(Object.keys(treat).length ? { treat } : {}) }, spicy = shop.spicySoups.includes(soup), empty = plain.pieces === 0, rollG = useRolling(plain.avg), rollP = useRolling(plain.priceAvg);
  useEffect(() => setSaved(null), [items, soup, spice, boil, treat]); useEffect(() => setShared(''), [items, soup, spice, boil, treat, name, view.at]); // both are about the order as it was
  useEffect(() => onLive({ draft, opened: phase === 'ready' || phase === 'failed' }));
  // The froyo machines are one area: one tab for all of them.
  const tabs = shop.sections.reduce<{ name: string; icon: string; from: number; to: number }[]>((t, s, i) => { const last = t[t.length - 1]; if (s.area === 'froyo' && last && shop.sections[last.to].area === 'froyo') last.to = i; else t.push({ name: s.name, icon: s.icon, from: i, to: i }); return t; }, []);
  const go = (v: View) => { const e = engine.current; setSheet(null); if (!e) { setView(v); return; } if (view.at === 'table' && v.at !== 'table') e.cook(null); e.walkTo(v); };
  const weigh = () => { go({ at: 'scale' }); }; const weighed = useRef('');
  useEffect(() => { if (view.at !== 'scale') { weighed.current = ''; return; } const key = weightRange(plain); if (empty) return; const shown = [weightRange(plain).replace(' g', 'g'), priceRange(full)] as const; if (weighed.current !== key) { weighed.current = key; engine.current?.weigh(plain.min, plain.max, ...shown); } else engine.current?.show(...shown); }, [view.at, plain, full, empty]);
  const wide = useRef(innerWidth); useEffect(() => { const f = () => (wide.current = innerWidth); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []);
  const leaving = useRef(0); const serve = () => { const e = engine.current; setPrinted(false); setName((n) => n || shop.words.mine); if (e) { if (leaving.current) return; leaving.current = window.setTimeout(() => { leaving.current = 0; if (engine.current !== e || e.where !== 'scale') return; e.setView({ at: 'table' }); e.cook(base ?? PLAIN, { spice, spicy, fried: shop.fry.filter((id) => !boil.includes(id)) }); }, e.enjoy()); } else setView({ at: 'table' }); };
  const heat = useRef<HTMLDivElement>(null), flare = (n: number) => {
    engine.current?.sound.fire(n); if (calm()) return;
    heat.current?.animate([{ opacity: 0 }, { opacity: 0.1 + n * 0.3, offset: 0.14 }, { opacity: 0 }], { duration: 500 + n * 320, easing: 'ease-out' });
    if (n > 1) panel.current?.animate(Array.from({ length: 9 }, (_, i) => ({ transform: `translate(${i === 8 ? 0 : (i % 2 ? 1 : -1) * (n - 1) * 2 * (1 - i / 8)}px, ${i === 8 ? 0 : (i % 3) - 1}px)` })), { duration: 220 + n * 60 });
  };
  const store = () => { const id = (crypto.randomUUID?.() ?? String(Date.now() + Math.random())); setSaved(onSave({ ...draft, name: name.trim() || shop.words.mine, id, rating, notes: notes.trim(), savedAt: new Date().toISOString() }) ? 'yes' : 'no'); setSheet(null); };
  const share = async () => { const url = location.origin + location.pathname + toHash({ ...draft, name: name.trim() || shop.words.mine }); try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: name || shop.words.mine, url }); else { await navigator.clipboard.writeText(url); setShared('Link copied'); } } catch (e) { if ((e as Error).name !== 'AbortError') setShared(url); } };
  if (import.meta.env.DEV) dev.shop = { shop, draft, view, phase, engine: engine.current,
    set: (d) => { itemsRef.current = d.items; setItems(d.items); setSoup(d.soup); setSpice(d.spice); setBoil(d.boil); setName(d.name); treatRef.current = d.treat ?? {}; setTreat(treatRef.current); engine.current?.setItems(d.items); engine.current?.setTreat(treatRef.current, true); },
    jump: (v) => { const e = engine.current; setSheet(null); if (!e) return setView(v); if (view.at === 'table') e.cook(null); e.setView(v); },
    finish: () => { const e = engine.current; setSheet(null); setPrinted(false); setName((n) => n || shop.words.mine); if (!e) return setView({ at: 'table' }); if (view.at === 'table') e.cook(null); e.setView({ at: 'table' }); e.cook(base ?? PLAIN, { spice, spicy, fried: shop.fry.filter((id) => !boil.includes(id)) }); }, fail: setPhase };
  useEffect(() => () => { if (import.meta.env.DEV) dev.shop = undefined; }, []);
  if (phase === 'away') throw new Error('The site stopped answering while the shop was loading'); // Guard takes over
  const flat = phase === 'failed';

  const list = (only?: boolean) => <ul className="picks">{shop.ingredients.filter((i) => !only || items[i.id]).map((i) => <li key={i.id} className={items[i.id] ? 'has' : ''}><Food shop={shop} id={i.id} /><span><b>{i.name}{i.id === S.love[cup ? 'dessert' : 'mala'] && <em className="fav" aria-label="your favourite">✦</em>}</b><small>{averageGrams(i)} g  {money(averagePrice(shop, i))}</small></span><span className="step"><button aria-label={`Take out one ${i.name}`} disabled={!items[i.id]} onClick={() => change(i.id, -1)}>−</button><output key={items[i.id] ?? 0} aria-label={`${i.name} in ${shop.words.holds}`}>{items[i.id] ?? 0}</output><button aria-label={`Add one ${i.name}`} disabled={(items[i.id] ?? 0) >= MAX_EACH || !!noRoom(shop, items, i.id)} onClick={() => change(i.id, 1)}>+</button></span></li>)}</ul>;
  const ready = phase !== 'loading', inBay = view.at === 'bay' || (flat && view.at === 'walk');

  return (
    <div className={`stage ${view.at}${flat ? ' flat' : ''}`}>
      {!flat && <canvas ref={canvas} aria-label={`3D view of ${shop.name}. The ingredient list is a text version.`} />}
      {flat && view.at !== 'table' && <div className="flatlist"><p>3D isn't available on this device. Weights, prices and recipes work the same.</p>{list()}</div>}

      <div className="top"><button className="sq logo" aria-label="Back to all shops" title="All shops" onClick={onLeave}><Logo /></button>{(view.at === 'bay' || view.at === 'treat') && <button className="sq" aria-label="Walk around the shop" title="Walk around" onClick={() => go({ at: 'walk' })}>{Icons.walk}</button>}<span />
        <button className="sq" aria-label="Ingredient list" title="Ingredient list" onClick={() => setSheet('list')} hidden={flat || view.at === 'table'}>{Icons.page}</button><button className="sq" aria-label={sound ? 'Mute' : 'Unmute'} title={sound ? 'Mute' : 'Unmute'} onClick={() => setting({ sound: !sound })} hidden={flat}>{sound ? Icons.sound : Icons.mute}</button></div>
      {speech && S.captions && <div className={`bubble ${speech.who}`} ref={bubble}><span key={speech.text} role="status">{speech.text}</span></div>}
      <div className="say" aria-live="polite">{said && <span key={said.n}>{said.id && <Food shop={shop} id={said.id} />}{said.text}</span>}</div>

      {ready && view.at === 'walk' && !flat && <><Stick onMove={(x, y) => engine.current?.setStick(x, y)} /><div className="go"><button className="btn" aria-label={cup ? 'Go to the yoghurt' : 'Go to the chiller'} onClick={() => go({ at: 'bay', bay: 0 })}>{cup ? Icons.swirl : Icons.chiller}{shop.words.go}</button>{shop.treat && <button className="btn" onClick={() => go({ at: 'treat' })}>{Icons.swirl}{shop.treat.name}</button>}{!empty && <button className="btn" aria-label={`Weigh ${shop.words.holds}`} onClick={weigh}>{Icons.scale}Scale</button>}</div></>}

      {ready && inBay && <div className="rail" ref={panel}>
        {!flat && <nav className="bays" aria-label={cup ? 'Counter sections' : 'Chiller sections'}>{tabs.map(({ name: b, icon, from, to }) => <button key={from} aria-current={view.at === 'bay' && view.bay >= from && view.bay <= to} onClick={() => !(view.at === 'bay' && view.bay >= from && view.bay <= to) && go({ at: 'bay', bay: from })}><Food id={icon} /><span>{b}</span></button>)}</nav>}
        <button className="ruler" aria-label={`Your ${shop.words.holds}, ${plain.pieces} ${cup ? 'portions' : 'pieces'}. Open to change it`} disabled={empty} onClick={() => setSheet('bowl')}><Tape shop={shop} items={items} /></button>
        <div className="sum"><b className="num">{Math.round(rollG)} g</b><b className="num">{money(rollP)}</b>{!empty && plain.avg < shop.pricing.minGrams && <small>{shop.pricing.minGrams} g minimum</small>}</div><button className="btn" aria-label="Weigh" disabled={empty} onClick={weigh}>{Icons.scale}Weigh</button>
      </div>}

      {ready && view.at === 'treat' && shop.treat && <div className="rail sweet" ref={panel}>
        <ul className="scoops">{shop.treat.items.map((t) => <li key={t.id} className={treat[t.id] ? 'has' : ''}><button className="scoop" aria-label={`Add ${t.name}`} disabled={(treat[t.id] ?? 0) >= MAX_TREAT} onClick={() => scoop(t.id, 1)}><i className={t.shape} style={{ '--c': t.colour } as CSSProperties} aria-hidden="true"><s /><s /><s /></i><span>{t.name}</span></button>{treat[t.id] ? <button className="less" aria-label={`Take out one ${t.name}`} onClick={() => scoop(t.id, -1)}>−<output>{treat[t.id]}</output></button> : null}</li>)}</ul>
        <div className="sum"><b className="num">{money(shop.treat.price)}</b><small>Free flow, not weighed</small></div><button className="btn" onClick={() => go({ at: 'bay', bay: 0 })}>{Icons.chiller}{shop.words.go}</button>
      </div>}

      {view.at === 'scale' && <div className="rail cook" ref={panel}>
        <div className="sum range"><b className="num">{weightRange(plain)}</b><b className="num" key={soup}>{priceRange(full)}</b>{plain.minimumApplied && <small>{shop.pricing.minGrams} g minimum</small>}</div>
        {shop.soups.length > 0 && <><Soups shop={shop} value={soup} onPick={(id) => { setSoup(id); engine.current?.sound.ladle(); }} />
        <Ways shop={shop} items={items} boil={boil} onChange={setBoil} />
        <Spice shop={shop} value={spice} off={!spicy} onChange={setSpice} onFlare={flare} /></>}
        {cup && <button className="ruler" aria-label="Your cup. Open to change it" disabled={empty} onClick={() => setSheet('bowl')}><Tape shop={shop} items={items} /></button>}
        <div className="row"><button className="btn plain" onClick={() => go(flat ? { at: 'walk' } : { at: 'bay', bay: shop.sections.length - 1 })}>Add more</button><button className="btn grow" disabled={empty} onClick={serve}>{shop.words.finish}</button></div>
      </div>}

      {view.at === 'table' && <div className={`final${printed ? ' done' : ''}`} ref={panel}>
        <Printer onFeed={() => engine.current?.sound.feed()} onDone={() => setPrinted(true)}><Label shop={shop} draft={draft} /></Printer>
        <div className="machine"><i className="slot" aria-hidden="true" />
          <div className="row"><button className="btn grow" onClick={() => setSheet('save')} disabled={saved === 'yes'}>{saved === 'yes' ? <>{Icons.tick}Saved</> : 'Save'}</button><button className="btn plain" onClick={share}>{Icons.share}Share</button><button className="btn plain" onClick={() => go(flat ? { at: 'walk' } : { at: 'bay', bay: 0 })}>Edit {shop.words.holds}</button></div>
          {saved === 'no' && <p className="label-note">This browser wouldn't store the recipe. Use Share to keep a link to it.</p>}{shared && <p className="label-note" role="status">{shared}</p>}
        </div>
      </div>}

      <div className="heatwave" ref={heat} aria-hidden="true" />
      {sheet === 'list' && <Sheet title={cup ? 'Everything here' : 'All ingredients'} onClose={() => setSheet(null)}>{list()}</Sheet>}
      {sheet === 'bowl' && <Sheet title={`Your ${shop.words.holds}`} onClose={() => setSheet(null)}>{empty ? <p>Your {shop.words.holds} is empty.</p> : list(true)}<div className="row"><button className="btn plain" disabled={empty} onClick={() => { setItems({}); itemsRef.current = {}; engine.current?.setItems({}); setSheet(null); }}>Empty the {shop.words.holds}</button></div></Sheet>}
      {sheet === 'save' && <Sheet title="Save recipe" onClose={() => setSheet(null)}><form className="form" onSubmit={(e) => { e.preventDefault(); store(); }}>
        <label>Name<input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} autoFocus /></label>
        <fieldset><legend>Rating</legend><div className="stars">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} aria-label={`${n} star${n > 1 ? 's' : ''}`} aria-pressed={rating === n} onClick={() => setRating(rating === n ? 0 : n)}>{n <= rating ? '★' : '☆'}</button>)}</div></fieldset>
        <label>Notes<textarea value={notes} maxLength={200} rows={2} onChange={(e) => setNotes(e.target.value)} placeholder={cup ? 'More mochi next time' : 'Less noodles next time'} /></label><button className="btn">Save recipe</button></form></Sheet>}
      {!gone && <Shutter shop={shop} done={pct} up={ready} />}
    </div>
  );
}

function Stick({ onMove }: { onMove(x: number, y: number): void }) {
  const knob = useRef<HTMLElement>(null), id = useRef<number | null>(null);
  const move = (e: React.PointerEvent<HTMLDivElement>) => { if (id.current !== e.pointerId) return; const b = e.currentTarget.getBoundingClientRect(), r = b.width / 2; let x = (e.clientX - b.left - r) / (r * 0.7), y = (e.clientY - b.top - r) / (r * 0.7); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } knob.current!.style.transform = `translate(${x * r * 0.5}px,${y * r * 0.5}px)`; onMove(l < 0.15 ? 0 : x, l < 0.15 ? 0 : y); };
  const end = (e: React.PointerEvent) => { if (id.current !== e.pointerId) return; id.current = null; knob.current!.style.transform = ''; onMove(0, 0); };
  return <div className="stick" aria-hidden="true" onPointerDown={(e) => { id.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={move} onPointerUp={end} onPointerCancel={end}><i ref={knob} /></div>;
}
