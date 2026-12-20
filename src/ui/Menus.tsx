import { lazy, Suspense, useState, type ReactNode } from 'react';
import { change, COLOURS, FACES, HATS, SIZES, useSettings, type Look } from '../core/settings';
import { hideout } from '../data/hideout';
import { ingredientById, shops } from '../data/shops';
import { Food, Sheet } from './bits';
import { Optional } from './Guard';
const Mirror = lazy(() => import('./Mirror'));

/** Your character's head, for the button that opens the wardrobe. */
export function Face({ look }: { look: Look }) {
  return <svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true"><path d="M24 5c10 0 14.500 8 15.500 20 .8 10-3 18-15.500 18S7.700 35 8.500 25C9.500 13 14 5 24 5z" fill={look.colour} /><rect x="13" y="13" width="22" height="18" rx="9" fill="#fff4e4" /><ellipse cx="19.500" cy="21" rx="2.400" ry="3.800" fill="#1b1514" /><ellipse cx="28.500" cy="21" rx="2.400" ry="3.800" fill="#1b1514" /><path d="M21.500 26c1.500 1.600 3.500 1.600 5 0" fill="none" stroke="#8a2f2a" strokeWidth="1.600" strokeLinecap="round" /><path d="M24 6c0-3 .500-4 .500-4M24.500 3c-3 .600-5-.500-6-2.400 3-.6 5 .4 6 2.400zm0 0c3 .600 5-.500 6-2.400-3-.6-5 .4-6 2.400z" fill="#79bd4b" /></svg>;
}

const desserts = [...new Set(shops.filter((s) => s.level === 'dessert').flatMap((s) => s.ingredients.filter((i) => !i.pour).map((i) => i.id)))];
export function Wardrobe({ onClose }: { onClose(): void }) {
  const { look, love } = useSettings(), wear = (k: Partial<Look>) => change({ look: { ...look, ...k } }), [glad, setGlad] = useState(0);
  return <Sheet title="Your character" wide onClose={onClose}><div className="wardrobe">
    <div className="mirror"><Optional instead={<p>The preview didn't load, but your choices still count.</p>}><Suspense fallback={null}><Mirror look={look} glad={glad} /></Suspense></Optional></div>
    <div className="racks">
      <fieldset><legend>Colour</legend><div className="dabs">{COLOURS.map((c, i) => <label key={c} style={{ background: c }}><input type="radio" name="colour" aria-label={`Colour ${i + 1}`} checked={look.colour === c} onChange={() => wear({ colour: c })} /></label>)}</div></fieldset>
      <fieldset className="sizes"><legend>Size</legend>{SIZES.map(([k, name]) => <Slide key={k} name={name} value={look[k]} min={k === 'tall' || k === 'feet' ? 0.8 : 0.85} max={k === 'feet' ? 1.4 : k === 'deep' ? 1.3 : 1.25} onChange={(n) => wear({ [k]: n })} />)}</fieldset>
      <Chips name="On your head" list={HATS} value={look.hat} onPick={(hat) => wear({ hat })} />
      <Chips name="Eyewear" list={FACES} value={look.face} onPick={(face) => wear({ face })} />
      <Switch name="Backpack" on={look.bag} onChange={(bag) => wear({ bag })} />
      <Favourite name="Favourite in mala" ids={hideout.ingredients.map((i) => i.id)} value={love.mala} onPick={(mala) => { change({ love: { ...love, mala } }); setGlad((n) => n + 1); }} />
      <Favourite name="Favourite on dessert" ids={desserts} value={love.dessert} onPick={(dessert) => { change({ love: { ...love, dessert } }); setGlad((n) => n + 1); }} />
    </div></div></Sheet>;
}
const Chips = ({ name, list, value, onPick }: { name: string; list: [string, string][]; value: string; onPick(id: string): void }) => <fieldset><legend>{name}</legend><div className="chips">{list.map(([id, label]) => <label key={id}><input type="radio" name={name} checked={value === id} onChange={() => onPick(id)} /><span>{label}</span></label>)}</div></fieldset>;
const Favourite = ({ name, ids, value, onPick }: { name: string; ids: string[]; value: string; onPick(id: string): void }) => <fieldset className="loves"><legend>{name}<b>{ingredientById(value)?.name}</b></legend><div>{ids.map((id) => <label key={id} title={ingredientById(id)!.name}><input type="radio" name={name} aria-label={ingredientById(id)!.name} checked={value === id} onChange={() => onPick(id)} /><Food id={id} /></label>)}</div></fieldset>;
const Slide = ({ name, value, min, max, onChange, say }: { name: string; value: number; min: number; max: number; onChange(n: number): void; say?: string }) => <label className="slide"><span>{name}</span><input type="range" min={min} max={max} step={0.05} value={value} aria-valuetext={say} onChange={(e) => onChange(+e.target.value)} /></label>;
const Switch = ({ name, hint, on, onChange }: { name: string; hint?: string; on: boolean; onChange(x: boolean): void }) => <label className="switch"><span>{name}{hint && <small>{hint}</small>}</span><input type="checkbox" role="switch" checked={on} onChange={(e) => onChange(e.target.checked)} /></label>;

const Keys = ({ children }: { children: string }) => <>{children.split(' ').map((k) => <kbd key={k}>{k}</kbd>)}</>;
const CONTROLS: [string, ReactNode, string][] = [
  ['Walk', <Keys>W A S D</Keys>, 'Joystick'], ['Look around', 'Drag', 'Drag'], ['Go to a section', 'Click it', 'Tap it'], ['Next or last section', <Keys>A D</Keys>, 'Swipe'], ['Take food', 'Click a tub', 'Tap a tub'], ['Pour yoghurt', 'Hold a spout', 'Hold a spout'], ['Put food back', 'Click your bowl', 'Tap your bowl'], ['Step back', <Keys>S</Keys>, 'Walk button'],
];
export function Options({ onClose }: { onClose(): void }) {
  const s = useSettings(), pc = (n: number) => `${Math.round(n * 100)} percent`;
  return <Sheet title="Settings" onClose={onClose}><div className="options">
    <section><h3>Sound</h3><Switch name="Sound on" on={s.sound} onChange={(sound) => change({ sound })} /><Slide name="Effects" min={0} max={1} value={s.effects} say={pc(s.effects)} onChange={(effects) => change({ effects })} /><Slide name="Voices" min={0} max={1} value={s.voices} say={pc(s.voices)} onChange={(voices) => change({ voices })} /></section>
    <section><h3>Accessibility</h3>
      <Switch name="Less movement" hint="Stops bouncing, sparkles and camera swoops" on={s.calm} onChange={(calm) => change({ calm })} /><Switch name="Larger text" on={s.big} onChange={(big) => change({ big })} /><Switch name="Stronger contrast" on={s.bold} onChange={(bold) => change({ bold })} /><Switch name="Speech bubbles" on={s.captions} onChange={(captions) => change({ captions })} /><Switch name="Joystick on the right" on={s.lefty} onChange={(lefty) => change({ lefty })} /><Slide name="Walking speed" min={0.5} max={2} value={s.speed} say={pc(s.speed)} onChange={(speed) => change({ speed })} /><Switch name="Simpler graphics" hint="For older phones. Applies when you next enter a shop" on={s.light} onChange={(light) => change({ light })} /></section>
    <section><h3>Controls</h3><table><thead><tr><th /><th>Computer</th><th>Phone</th></tr></thead><tbody>{CONTROLS.map(([a, b, c]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>)}</tbody></table></section>
  </div></Sheet>;
}
