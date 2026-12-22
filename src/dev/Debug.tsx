import { useEffect, useReducer, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { levels } from '../data/levels';
import { capture } from './capture';
import { dev } from './hooks';
import * as T from './tools';
import './debug.css';

const errors: string[] = [], log = (x: unknown) => { errors.push(`${new Date().toLocaleTimeString()} ${x instanceof Error ? x.stack ?? x.message : String(x)}`.slice(0, 600)); if (errors.length > 10) errors.shift(); };
addEventListener('error', (e) => log(e.error ?? e.message)); addEventListener('unhandledrejection', (e) => log(e.reason)); const loud = console.error; console.error = (...a) => { log(a.map((x) => (x instanceof Error ? x.stack : String(x))).join(' ')); loud(...a); };

/** Frames in the last second, and the longest one. */
const beat = { times: [] as number[], last: performance.now() }; const count = (t: number) => { beat.times.push(t - beat.last); beat.last = t; let sum = 0, i = beat.times.length; while (i > 0 && sum < 1000) sum += beat.times[--i]; beat.times.splice(0, i); requestAnimationFrame(count); }; requestAnimationFrame(count);

function Panel({ onNote }: { onNote(): void }) {
  const [, draw] = useReducer((n: number) => n + 1, 0), [grams, setGrams] = useState('400'), [price, setPrice] = useState('15'), [busy, setBusy] = useState(false);
  useEffect(() => { const t = setInterval(draw, 250); return () => clearInterval(t); }, []);
  const s = dev.shop, on = !!s && s.phase !== 'loading', e = on ? T.engine() : null, v = s?.view, mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory, info = e?.r.info;
  const run = (f: () => unknown) => async () => { setBusy(true); try { await f(); } catch (x) { log(x); } setBusy(false); };
  const B = (name: string, f: () => unknown, o: { off?: boolean; lit?: boolean } = {}) => <button key={name} disabled={busy || o.off} aria-pressed={o.lit} onClick={(ev) => { ev.currentTarget.blur(); void run(f)(); }}>{name}</button>;
  return <div className="dev-panel" role="group" aria-label="Debug">
    <p className="dev-stat"><b>{beat.times.length} fps</b><span>{Math.round(Math.max(0, ...beat.times))} ms worst</span>{mem && <span>{Math.round(mem.usedJSHeapSize / 1048576)} MB</span>}{info && <><span>{info.render.calls} draws</span><span>{Math.round(info.render.triangles / 1000)}k triangles</span><span>{info.memory.textures} textures</span></>}</p>
    <h3>Jump</h3>
    <select aria-label="Shop" value={s?.shop.id ?? ''} disabled={busy} onChange={(ev) => { const id = ev.target.value; ev.target.blur(); void run(() => (id ? T.open(id) : T.home()))(); }}><option value="">Menu</option>{levels.map((l) => l.cards.some((c) => c.ready) && <optgroup key={l.id} label={l.name}>{l.cards.filter((c) => c.ready).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</optgroup>)}</select>
    <div>{on && B('Entrance', T.entrance, { off: !e })}{on && s!.shop.sections.map((x, i, l) => <button key={i} disabled={busy} aria-pressed={v!.at === 'bay' && v!.bay === i} onClick={(ev) => { ev.currentTarget.blur(); s!.jump({ at: 'bay', bay: i }); }}>{x.name}{l.filter((q) => q.name === x.name).length > 1 && ` ${l.slice(0, i + 1).filter((q) => q.name === x.name).length}`}</button>)}{on && s!.shop.treat && B(s!.shop.treat.name, () => s!.jump({ at: 'treat' }), { lit: v!.at === 'treat' })}{on && B('Cashier', () => s!.jump({ at: 'scale' }), { lit: v!.at === 'scale' })}{on && B('Receipt', T.finish, { lit: v!.at === 'table' })}{B('Character', () => T.screen('me'))}{B('Settings', () => T.screen('settings'))}</div>
    <h3>Time</h3>
    <div>{B(T.now.paused ? 'Play' : 'Pause', () => T.setTime({ paused: !T.now.paused }), { lit: T.now.paused })}{B('Step', T.stepOne, { off: !e })}{[0.1, 0.25, 0.5, 1, 2, 4].map((n) => B(`${n}×`, () => T.setTime({ speed: n }), { lit: T.now.speed === n }))}</div>
    <h3>Bowl</h3>
    <div>{B('Random', T.mix, { off: !on })}{B('Full', T.stuff, { off: !on })}{B('Empty', T.empty, { off: !on })}{B('Restock', T.restock, { off: !e })}</div>
    <form onSubmit={(ev) => { ev.preventDefault(); void run(() => T.fillTo({ grams: Math.max(1, +grams || 0) }))(); }}><input aria-label="Weight" inputMode="decimal" value={grams} onChange={(ev) => setGrams(ev.target.value)} />g<button disabled={!on || busy}>Set weight</button></form>
    <form onSubmit={(ev) => { ev.preventDefault(); void run(() => T.fillTo({ price: Math.max(0.01, +price || 0) }))(); }}><input aria-label="Price" inputMode="decimal" value={price} onChange={(ev) => setPrice(ev.target.value)} />S$<button disabled={!on || busy}>Set price</button></form>
    <h3>Player</h3>
    <div>{B('Walk through walls', () => T.toggle('ghost'), { lit: T.now.ghost })}{B('Teleport', () => T.toggle('teleport'), { lit: T.now.teleport })}{B('Free camera', () => T.toggle('fly'), { lit: T.now.fly })}{B('Collision boxes', () => T.toggle('boxes'), { lit: T.now.boxes })}</div>
    <h3>End</h3>
    <div>{B('Finish order', T.finish, { off: !on })}{B('Crash shop', () => s!.fail('away'), { off: !on })}{B('No 3D', () => s!.fail('failed'), { off: !on })}</div>
    <h3>State</h3>
    <div>{B('Save', T.keep)}{B('Load', T.restore, { off: !T.kept() })}{B('Note', onNote)}</div>
    <h3>Reset</h3>
    <div>{B('Shop', T.again, { off: !s })}{B('Game', T.fromTheTop)}{B('Saved data', T.forget)}</div>
  </div>;
}

/** What the game looked like and what state it was in, with room to say what is wrong. */
function Note({ shot, state, onClose }: { shot: string; state: string; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null), [text, setText] = useState(''), [how, setHow] = useState<'' | 'sending' | 'Not saved'>('');
  useEffect(() => { box.current?.showModal(); }, []);
  const send = async () => { if (!text.trim() || how === 'sending') return; setHow('sending'); try { const r = await fetch('/__note', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ png: shot, text: text.trim(), state }) }); if (!r.ok) throw new Error(`Note refused: ${r.status}`); onClose(); } catch (x) { log(x); setHow('Not saved'); } };
  return <dialog ref={box} className="dev-note" aria-label="Note" onClose={onClose} onKeyDown={(e) => e.stopPropagation()}><form onSubmit={(e) => { e.preventDefault(); void send(); }}><img src={shot} alt="" /><textarea aria-label="Note" autoFocus rows={4} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void send(); }} />{how === 'Not saved' && <p role="alert">{how}</p>}<div><button type="button" onClick={onClose}>Cancel</button><button disabled={!text.trim() || how === 'sending'}>Send</button></div></form></dialog>;
}

function Debug() {
  const [open, setOpen] = useState(() => sessionStorage.getItem('dev') === '1'), [note, setNote] = useState<{ shot: string; state: string } | null>(null), taking = useRef(false);
  useEffect(() => sessionStorage.setItem('dev', open ? '1' : ''), [open]); useEffect(() => { const t = setInterval(T.attach, 100); return () => clearInterval(t); }, []);
  const take = async () => { if (taking.current) return; taking.current = true; const s = dev.shop, state = [`- Screen: ${s ? `${s.shop.name}, ${s.view.at}${s.view.at === 'bay' ? ` (${s.shop.sections[s.view.bay].name})` : ''}` : 'Menu'}`, `- Window: ${innerWidth} × ${innerHeight} at ${devicePixelRatio}x`, `- Browser: ${navigator.userAgent}`, '', '## Errors', '', errors.length ? `\`\`\`\n${errors.join('\n')}\n\`\`\`` : 'None', '', '## Game state', '', `\`\`\`json\n${JSON.stringify(T.snapshot())}\n\`\`\``].join('\n'); let shot = ''; try { shot = await capture(); } catch (x) { log(x); const e = T.engine(); if (e) { e.r.render(e.scene, e.cam); shot = e.canvas.toDataURL(); } } setNote({ shot, state }); };
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.code !== 'Backquote' || e.metaKey || e.ctrlKey || e.altKey || e.repeat || (e.target as HTMLElement).closest?.('input:not([type=range],[type=radio],[type=checkbox]),textarea')) return; e.preventDefault(); e.stopImmediatePropagation(); void take(); }; addEventListener('keydown', f, true); return () => removeEventListener('keydown', f, true); }, []);
  return <>{open && <Panel onNote={take} />}<button className="dev-wand" aria-label="Debug" aria-expanded={open} onClick={(e) => { e.currentTarget.blur(); setOpen(!open); }}><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3.500 20.500 11-11M12.500 7.500l4 4" /><path d="M18 2.500v4M16 4.500h4M20.500 11v3M19 12.500h3M9 3v3M7.500 4.500h3" /></svg></button>{note && <Note {...note} onClose={() => { taking.current = false; setNote(null); }} />}</>;
}
const spot = document.createElement('div'); spot.id = 'dev'; document.body.append(spot); createRoot(spot).render(<Debug />);
