import type { Ingredient, Shop } from '../data/types';
import type { Items } from './price';

export interface Recipe { id: string; shop: string; name: string; items: Items; soup: string; spice: number; rating: number; notes: string; savedAt: string;
  /** Which of the shop's fryable ingredients to boil instead. */
  boil: string[]; v: 2;
  /** Scoops from the flat-price dessert station, where the shop has one. */ treat?: Items }
export type Draft = Pick<Recipe, 'shop' | 'name' | 'items' | 'soup' | 'spice' | 'boil' | 'v' | 'treat'>;

const KEY = 'weighnow.recipes.v1';
export const MAX_EACH = 20;
/** Keeps the bowl drawable on any phone. Nobody orders more than this. */
export const MAX_PIECES = 80;

/** What a paper tub holds: pours of yoghurt, spoons of toppings, runs of sauce. */
export const CUP_ROOM = { yoghurt: 26, top: 24, sauce: 6 };
const part = (i: Ingredient) => (i.pour ?? 'top');
/** Why one more of this won't fit, or null if it will. */
export function noRoom(shop: Shop, items: Items, id: string): string | null {
  const g = shop.ingredients.find((i) => i.id === id); if (!g) return 'Not sold here'; if ((items[id] ?? 0) >= MAX_EACH) return `${MAX_EACH} ${g.name} is the most you can add`;
  if (shop.words.holds === 'bowl') return Object.values(items).reduce((a, b) => a + b, 0) >= MAX_PIECES ? 'The bowl is full' : null;
  const k = part(g), n = shop.ingredients.filter((i) => part(i) === k).reduce((s, i) => s + (items[i.id] ?? 0), 0); return n >= CUP_ROOM[k] ? 'The cup is full' : null;
}

/** Numbers and words only: turning a stranger's object into either can throw. */
const num = (x: unknown) => (typeof x === 'number' || typeof x === 'string' ? Number(x) : NaN), text = (x: unknown) => (typeof x === 'string' ? x : '');
/** Recipes can arrive from a link or old storage, so never trust the shape. */
export function cleanDraft(raw: unknown, shop: Shop): Draft | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (r.shop !== shop.id || !r.items || typeof r.items !== 'object') return null;
  const items: Items = {};
  for (const i of shop.ingredients) {
    const n = Math.floor(num((r.items as Record<string, unknown>)[i.id]));
    for (let k = Math.min(n, MAX_EACH) || 0; k > 0 && !noRoom(shop, items, i.id); k--) items[i.id] = (items[i.id] ?? 0) + 1;
  }
  if (!Object.keys(items).length) return null;
  const soup = shop.soups.find((s) => s.id === r.soup) ?? shop.soups.find((s) => s.id === shop.soup) ?? shop.soups[0];
  // Version 1 had three levels: Mild, Medium, Hot. They are now Mild, Medium and Big on a scale of four.
  const n = Math.max(0, Math.floor(num(r.spice)) || 0), spice = Math.min(Math.max(0, shop.spice.length - 1), r.v === 2 || n === 0 ? n : n + 1);
  const boil = Array.isArray(r.boil) ? shop.fry.filter((id) => (r.boil as unknown[]).includes(id)) : [];
  const treat: Items = {}; if (shop.treat && r.treat && typeof r.treat === 'object') for (const t of shop.treat.items) { const k = Math.min(3, Math.floor(num((r.treat as Record<string, unknown>)[t.id])) || 0); if (k > 0) treat[t.id] = k; }
  return { v: 2, shop: shop.id, items, soup: soup?.id ?? '', spice, boil, name: text(r.name).slice(0, 40), ...(Object.keys(treat).length ? { treat } : {}) };
}

export function loadRecipes(): Recipe[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(list) ? list.filter((r) => r && typeof r.id === 'string' && r.items && typeof r.name === 'string') : [];
  } catch { return []; }
}
/** Returns false when the browser refuses to store (private mode, full disk). */
export function storeRecipes(list: Recipe[]) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch { return false; }
}

const b64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));

/** The recipe lives after the #, so it is never sent to a server. */
export const toHash = (d: Draft) => `#r=${b64(JSON.stringify({ v: 2, shop: d.shop, name: d.name, items: d.items, soup: d.soup, spice: d.spice, ...(d.boil.length ? { boil: d.boil } : {}), ...(d.treat && Object.keys(d.treat).length ? { treat: d.treat } : {}) }))}`;
export function fromHash(hash: string): unknown {
  const m = /^#r=([\w-]{1,4000})$/.exec(hash);
  if (!m) return null;
  try { return JSON.parse(unb64(m[1])); } catch { return null; }
}

/** What the order costs on top of its weight: the soup, and one flat price for the dessert station however much you take. */
export const extrasFor = (shop: Shop, d: { soup: string; treat?: Items }) => (shop.soups.find((s) => s.id === d.soup)?.extra ?? 0) + (shop.treat && d.treat && Object.keys(d.treat).length ? shop.treat.price : 0);
