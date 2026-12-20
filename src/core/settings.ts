import { useSyncExternalStore } from 'react';

/** How the player looks, what they love to eat, and how they like the game to behave. Kept on this device only. */
export interface Look { colour: string; tall: number; wide: number; deep: number; feet: number; hat: string; face: string; bag: boolean }
export interface Settings { look: Look; love: { mala: string; dessert: string }; sound: boolean; effects: number; voices: number; calm: boolean; big: boolean; bold: boolean; captions: boolean; lefty: boolean; speed: number; light: boolean }
export const COLOURS = ['#ffc422', '#ff8a3c', '#f2564a', '#ff8fb4', '#b48cf2', '#6aa8f5', '#45c7c1', '#6cc46a', '#f6efe4', '#8a6a55'];
export const HATS: [string, string][] = [['', 'None'], ['sprout', 'Sprout'], ['chilli', 'Chilli'], ['bow', 'Bow'], ['flower', 'Flower'], ['mushroom', 'Mushroom'], ['beanie', 'Beanie'], ['cap', 'Cap'], ['crown', 'Crown'], ['bowl', 'Bowl']];
export const FACES: [string, string][] = [['', 'None'], ['glasses', 'Glasses'], ['shades', 'Shades']];
export const SIZES: [keyof Look & ('tall' | 'wide' | 'deep' | 'feet'), string][] = [['tall', 'Height'], ['wide', 'Width'], ['deep', 'Belly'], ['feet', 'Feet']];
const KEY = 'weighnow.settings.v1', between = (x: unknown, a: number, b: number, d: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : d), one = <T,>(x: unknown, list: readonly T[], d: T) => (list.includes(x as T) ? (x as T) : d);
/** Never trust stored data: fill gaps and clamp everything. */
export function cleanSettings(raw: unknown): Settings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>, k = (r.look && typeof r.look === 'object' ? r.look : {}) as Record<string, unknown>, v = (r.love && typeof r.love === 'object' ? r.love : {}) as Record<string, unknown>, yes = (x: unknown, d: boolean) => (typeof x === 'boolean' ? x : d), id = (x: unknown, d: string) => (typeof x === 'string' && /^[a-z]{0,20}$/.test(x) ? x : d);
  return {
    look: { colour: one(k.colour, COLOURS, COLOURS[0]), tall: between(k.tall, 0.8, 1.25, 1), wide: between(k.wide, 0.85, 1.25, 1), deep: between(k.deep, 0.85, 1.3, 1), feet: between(k.feet, 0.8, 1.4, 1), hat: one(k.hat, HATS.map((h) => h[0]), 'sprout'), face: one(k.face, FACES.map((h) => h[0]), ''), bag: yes(k.bag, true) },
    love: { mala: id(v.mala, 'lotus'), dessert: id(v.dessert, 'strawberry') },
    sound: yes(r.sound, true), effects: between(r.effects, 0, 1, 0.8), voices: between(r.voices, 0, 1, 0.7), calm: yes(r.calm, false), big: yes(r.big, false), bold: yes(r.bold, false), captions: yes(r.captions, true), lefty: yes(r.lefty, false), speed: between(r.speed, 0.5, 2, 1), light: yes(r.light, false),
  };
}
let now: Settings = (() => { try { return cleanSettings(JSON.parse(localStorage.getItem(KEY) ?? '{}')); } catch { return cleanSettings({}); } })(); const heard = new Set<() => void>();
const apply = () => { if (typeof document === 'undefined') return; const c = document.documentElement.classList; c.toggle('calm', calm()); c.toggle('big', now.big); c.toggle('bold', now.bold); c.toggle('lefty', now.lefty); };
export const settings = () => now;
export function change(s: Partial<Settings>) { now = cleanSettings({ ...now, ...s }); try { localStorage.setItem(KEY, JSON.stringify(now)); } catch { /* private mode: lasts until the page closes */ } apply(); heard.forEach((f) => f()); }
export const watch = (f: () => void) => { heard.add(f); return () => { heard.delete(f); }; };
export const useSettings = () => useSyncExternalStore(watch, settings, settings);
/** True when the device or the player asks for less movement. */
const still = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
/** True when the player or their device asks for less movement. Cheap enough to call every frame. */
export const calm = () => now.calm || !!still?.matches;
apply(); still?.addEventListener?.('change', apply);
