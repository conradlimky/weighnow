import { describe, expect, it } from 'vitest';
import { hideout as real, ingredients } from '../data/hideout';
// The full shared list, so these sums don't move whenever a shop's chiller changes.
const hideout = { ...real, ingredients };
import { gongyuan, ocd, piaoxiang, yangguofu, zhangliang } from '../data/mala';
import { levels } from '../data/levels';
import { shopById, shops } from '../data/shops';
import { averageGrams, averagePrice, money, priceFor, priceRange, totals, weightRange } from './price';
import { cleanDraft, CUP_ROOM, fromHash, noRoom, toHash, extrasFor } from './recipes';

describe('weights and prices', () => {
  it('shows an average for one ingredient and a range for the bowl', () => {
    expect(averageGrams(hideout.ingredients.find((i) => i.id === 'corn')!)).toBe(55);
    const t = totals(hideout, { corn: 2, glass: 1 });
    expect([t.min, t.max, t.avg]).toEqual([210, 310, 260]);
    expect([t.priceMin, t.priceMax, t.priceAvg]).toEqual([6.83, 10.08, 8.45]);
    expect(weightRange(t)).toBe('210–310 g');
    expect(priceRange(t)).toBe('S$6.83–10.08');
  });
  it('adds the soup once', () => expect(totals(hideout, { corn: 2, glass: 1 }, 2.5).priceMin).toBe(9.33));
  it('applies a shop minimum and taxes', () => {
    const zl = { ...hideout, pricing: { per100g: 3.08, minGrams: 300, service: 0, gst: 0 } };
    const t = totals(zl, { corn: 2, glass: 1 });
    expect([t.priceMin, t.priceMax, t.minimumApplied]).toEqual([9.24, 9.55, true]);
    expect(priceFor({ ...hideout, pricing: { per100g: 3.28, minGrams: 280, service: 0.1, gst: 0.09 } }, 280)).toBe(11.01);
  });
  it('one piece costs the same on its card as in the bowl', () => { for (const i of hideout.ingredients) expect(averagePrice(hideout, i)).toBe(totals(hideout, { [i.id]: 1 }).priceAvg); });
  it('is zero for an empty bowl', () => expect(totals(hideout, {}).priceMax).toBe(0));
  it('never uses approximate wording', () => expect(money(1.7875)).toBe('S$1.79'));
  it('fills every mala chiller with 36 known ingredients, no baby octopus', () => {
    for (const s of [real, yangguofu, gongyuan, zhangliang, ocd, piaoxiang]) { expect(s.ingredients).toHaveLength(36); expect(s.ingredients.every(Boolean)).toBe(true); expect(new Set(s.ingredients.map((i) => i.id)).size).toBe(36); expect(s.ingredients.some((i) => i.id === 'octopus')).toBe(false); }
  });
  it('has sane ranges', () => {
    expect(new Set(hideout.ingredients.map((i) => i.id)).size).toBe(hideout.ingredients.length);
    for (const i of hideout.ingredients) expect(i.max).toBeGreaterThan(i.min);
  });
});

describe('shared recipes', () => {
  const d = { v: 2 as const, shop: hideout.id, name: 'Friday 麻辣 🌶', items: { corn: 2, potato: 4 }, soup: 'mala', spice: 2, boil: ['potato'] };
  it('moves old three-level spice onto the new scale', () => expect([0, 1, 2].map((spice) => hideout.spice[cleanDraft({ shop: hideout.id, items: { corn: 1 }, spice }, hideout)!.spice])).toEqual(['Mild', 'Medium', 'Big']));
  it('survives a round trip through a link', () => expect(cleanDraft(fromHash(toHash(d)), hideout)).toEqual(d));
  it('keeps the dessert bar: one flat price however much, capped, and only where there is one', () => {
    const t = { v: 2 as const, shop: ocd.id, name: '', items: { corn: 1 }, soup: 'tomato', spice: 1, boil: [], treat: { icecream: 2, mangopearl: 3 } };
    expect(cleanDraft(fromHash(toHash(t)), ocd)).toEqual(t); expect(extrasFor(ocd, t)).toBe(1); expect(extrasFor(ocd, { soup: 'tomato' })).toBe(0);
    expect(cleanDraft({ ...t, treat: { icecream: 99, nope: 2, redbean: -1 } }, ocd)!.treat).toEqual({ icecream: 3 }); expect(cleanDraft({ ...t, shop: hideout.id }, hideout)).not.toHaveProperty('treat');
  });
  it('caps a huge bowl', () => {
    const all = cleanDraft({ shop: hideout.id, items: Object.fromEntries(hideout.ingredients.map((i) => [i.id, 20])) }, hideout)!;
    expect(Object.values(all.items).reduce((a, b) => a + b, 0)).toBe(80);
  });
  it('rejects junk', () => {
    for (const h of ['', '#r=', '#r=%%%', '#r=abcd', '#x=1']) expect(cleanDraft(fromHash(h), hideout)).toBeNull();
    expect(cleanDraft({ shop: 'other', items: { corn: 1 } }, hideout)).toBeNull();
    expect(cleanDraft({ shop: hideout.id, items: { corn: -3, nope: 5 } }, hideout)).toBeNull();
    expect(cleanDraft({ shop: hideout.id, items: { corn: 1e9 }, spice: 99, soup: 'x' }, hideout)).toMatchObject({ items: { corn: 20 }, spice: 3, soup: 'mala', boil: [] });
  });
});

describe.each(shops.map((s) => [s.name, s] as const))('%s', (_, shop) => {
  it('is complete', () => {
    const ids = shop.ingredients.map((i) => i.id); expect(new Set(ids).size).toBe(ids.length);
    expect(shop.sections.reduce((n, s) => n + s.count, 0)).toBe(ids.length); for (const s of shop.sections) expect(ids).toContain(s.icon);
    for (const i of shop.ingredients) { expect(i.min).toBeGreaterThan(0); expect(i.max).toBeGreaterThan(i.min); }
    for (const id of shop.spicySoups) expect(shop.soups.map((s) => s.id)).toContain(id); if (shop.soups.length) expect(shop.soups.map((s) => s.id)).toContain(shop.soup);
  });
  it('has a card showing the same price', () => { const c = levels.flatMap((l) => l.cards).find((x) => x.id === shop.id); expect(c?.ready).toBe(true); expect(c?.price).toBe(`S$${shop.pricing.per100g.toFixed(2)} / 100 g`); expect(shopById(shop.id)).toBe(shop); });
  it('shares and saves without losing anything', () => { const i = shop.ingredients, d = cleanDraft({ shop: shop.id, items: { [i[0].id]: 2, [i[i.length - 1].id]: 1 } }, shop)!; expect(cleanDraft(fromHash(toHash(d)), shop)).toEqual(d); });
  it('never shows approximate wording', () => expect(JSON.stringify(shop)).not.toMatch(/approx|~/i));
  it('fills up', () => {
    const d = cleanDraft({ shop: shop.id, items: Object.fromEntries(shop.ingredients.map((i) => [i.id, 99])) }, shop)!; for (const i of shop.ingredients) expect(noRoom(shop, d.items, i.id)).toBeTruthy();
    expect(Object.values(d.items).reduce((a, b) => a + b, 0)).toBe(shop.words.holds === 'cup' ? CUP_ROOM.yoghurt + CUP_ROOM.top + CUP_ROOM.sauce : 80);
  });
});

describe('links from strangers', () => {
  it('ignores objects where words and numbers belong', () => {
    const odd = { toString: 1 }, ok = { v: 2, shop: hideout.id, items: { potato: 2 } };
    expect(cleanDraft({ ...ok, name: odd, spice: odd }, hideout)).toMatchObject({ name: '', spice: 0, items: { potato: 2 } });
    expect(cleanDraft({ ...ok, items: { potato: odd } }, hideout)).toBeNull();
  });
});
