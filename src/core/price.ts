import type { Shop } from '../data/types';

export type Items = Record<string, number>;
export interface Totals { min: number; max: number; avg: number; priceMin: number; priceMax: number; priceAvg: number; minimumApplied: boolean; pieces: number }

const cents = (n: number) => Math.round((n + 1e-9) * 100) / 100;

/** Price of a weight at this shop, before extras. */
export function priceFor(shop: Shop, grams: number, extras = 0) {
  const { per100g, minGrams, service, gst } = shop.pricing;
  const billed = grams > 0 ? Math.max(grams, minGrams) : 0;
  return cents(((billed / 100) * per100g + extras) * (1 + service) * (1 + gst));
}

export function totals(shop: Shop, items: Items, extras = 0): Totals {
  let min = 0, max = 0, pieces = 0;
  for (const i of shop.ingredients) {
    const n = items[i.id] ?? 0;
    min += i.min * n; max += i.max * n; pieces += n;
  }
  const avg = (min + max) / 2;
  return {
    min: Math.round(min), max: Math.round(max), avg: Math.round(avg), pieces,
    priceMin: priceFor(shop, min, extras), priceMax: priceFor(shop, max, extras), priceAvg: priceFor(shop, avg, extras),
    minimumApplied: pieces > 0 && min < shop.pricing.minGrams,
  };
}

export const averageGrams = (i: { min: number; max: number }) => Math.round((i.min + i.max) / 2);
/** Price of one piece, from the exact average so it always matches the running total. */
export const averagePrice = (shop: Shop, i: { min: number; max: number }) => priceFor({ ...shop, pricing: { ...shop.pricing, minGrams: 0 } }, (i.min + i.max) / 2);
export const money = (n: number) => `S$${n.toFixed(2)}`;
export const weightRange = (t: Totals) => (t.min === t.max ? `${t.min} g` : `${t.min}–${t.max} g`);
export const priceRange = (t: Totals) => (t.priceMin === t.priceMax ? money(t.priceMin) : `${money(t.priceMin)}–${t.priceMax.toFixed(2)}`);
