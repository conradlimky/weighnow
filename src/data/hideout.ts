import { layouts } from './layouts';
import type { Cat, Ingredient, Shop } from './types';

// Each shop picks 36 of these for its chiller, 9 per bay, left to right, bottom shelf first.
// Ranges for most items come from Malamaxing; the rest are our own estimates.
const row = (cat: Cat, list: [string, string, number, number][]): Ingredient[] =>
  list.map(([id, name, min, max]) => ({ id, name, cat, min, max }));

export const ingredients: Ingredient[] = [
  ...row('veg', [
    ['bokchoy', 'Bok choy', 10, 18], ['napa', 'Napa cabbage', 20, 45], ['broccoli', 'Broccoli', 9, 13],
    ['enoki', 'Enoki', 40, 65], ['woodear', 'Black fungus', 5, 10], ['corn', 'Corn', 45, 65],
    ['potato', 'Potato', 12, 16], ['lotus', 'Lotus root', 14, 20], ['kelp', 'Kelp knot', 6, 12]]),
  ...row('tofu', [
    ['puff', 'Tofu puff', 10, 13], ['frozentofu', 'Frozen tofu', 20, 35], ['beancurd', 'Beancurd skin', 8, 14],
    ['cheesetofu', 'Cheese tofu', 16, 22], ['fishtofu', 'Fish tofu', 15, 19], ['ricecake', 'Rice cake', 8, 12],
    ['instant', 'Instant noodles', 75, 85], ['glass', 'Glass noodles', 120, 180], ['spinach', 'Spinach noodles', 90, 130]]),
  ...row('meat', [
    ['spam', 'Luncheon meat', 15, 25], ['sausage', 'Sausage', 45, 57], ['beef', 'Beef roll', 10, 20],
    ['lamb', 'Lamb roll', 10, 20], ['porkbelly', 'Pork belly', 12, 20], ['chicken', 'Chicken', 15, 25],
    ['quail', 'Quail egg', 9, 11], ['fishball', 'Fish ball', 12, 20], ['blood', 'Pork blood', 22, 30]]),
  ...row('sea', [
    ['cuttle', 'Cuttlefish ball', 12, 20], ['shrimpball', 'Shrimp ball', 13, 17], ['crab', 'Crab stick', 15, 18],
    ['prawn', 'Prawn', 18, 22], ['fishslice', 'Fish slice', 15, 25], ['squid', 'Squid ring', 5, 12],
    ['octopus', 'Baby octopus', 15, 55], ['clam', 'Clam', 35, 55], ['mussel', 'Mussel', 22, 38]]),
  // From the other shops' chillers. Our own estimates, one piece each.
  ...row('veg', [
    ['kingoyster', 'King oyster mushroom', 10, 18], ['shiitake', 'Shiitake', 10, 16], ['beansprout', 'Bean sprouts', 20, 35],
    ['lettuce', 'Lettuce', 10, 20], ['carrot', 'Carrot', 4, 8], ['okra', 'Okra', 10, 15], ['bamboo', 'Bamboo shoot', 8, 14], ['pumpkin', 'Pumpkin', 15, 25],
    ['cauliflower', 'Cauliflower', 9, 14], ['oystermush', 'Oyster mushroom', 8, 15], ['babycorn', 'Baby corn', 8, 12]]),
  ...row('tofu', [
    ['purplenoodle', 'Purple potato noodles', 90, 130], ['udon', 'Udon', 180, 200], ['youtiao', 'You tiao', 10, 16],
    ['taukwa', 'Tau kwa', 30, 45], ['mantou', 'Fried mantou', 20, 30], ['konjac', 'Konjac knot', 12, 18]]),
  ...row('meat', [['friedegg', 'Fried egg', 40, 55], ['meatball', 'Pork meatball', 14, 20], ['dumpling', 'Dumpling', 18, 25], ['intestine', 'Pork intestine', 10, 18]]),
  ...row('sea', [
    ['scallop', 'Scallop', 20, 30], ['roeball', 'Fish roe ball', 12, 18], ['lobsterball', 'Lobster ball', 13, 18],
    ['tako', 'Tako slice', 6, 12], ['otah', 'Cheese otah', 25, 35]]),
];

export const pick = (...rows: string[]): Ingredient[] => rows.join(' ').split(/\s+/).map((id) => ingredients.find((i) => i.id === id)!);

export const hideout: Shop = {
  id: 'hot-hideout', level: 'mala', name: 'A Hot Hideout', outlet: 'KINEX',
  pricing: { per100g: 3.25, minGrams: 0, service: 0, gst: 0 },
  priceChecked: '2026-12-17',
  priceNote: 'S$3.25 per 100 g, plus S$1.50 to S$2.50 for the soup or sauce. Reviews from September 2026 quote S$2.98, so check at the counter.',
  ingredients: pick('bokchoy lettuce broccoli enoki kingoyster shiitake woodear potato lotus', 'puff beancurd fishtofu ricecake mantou instant glass spinach purplenoodle', 'spam sausage porkbelly chicken quail friedegg meatball cheesetofu roeball', 'crab prawn fishslice squid scallop tako otah lobsterball kelp'),
  soups: [
    { id: 'dry', dry: true, glaze: '#f0ab84', name: 'Dry mala', note: 'Stir-fried, no soup', extra: 1.5, colour: '#7c1d10' },
    { id: 'stirfry', dry: true, glaze: '#e8b47a', name: 'Oriental stir fry', note: 'Dry, not spicy', extra: 1.5, colour: '#8a5a24' },
    { id: 'mala', glaze: '#ffe6d6', name: 'Mala collagen soup', note: 'Creamy and numbing', extra: 2.5, colour: '#c2502a' },
    { id: 'collagen', name: 'Collagen soup', note: 'Creamy, not spicy', extra: 2, colour: '#ecd9b4' },
    { id: 'tomato', name: 'Tomato collagen soup', note: 'Tangy, not spicy', extra: 2.5, colour: '#dd6a3a' },
  ],
  spicySoups: ['dry', 'mala'],
  spice: ['Mild', 'Small', 'Medium', 'Big'],
  fry: ['potato', 'lotus', 'fishslice'],  sections: [{ name: 'Vegetables', icon: 'bokchoy', kind: 'tubs', count: 9 }, { name: 'Tofu, noodles', icon: 'puff', kind: 'tubs', count: 9 }, { name: 'Meat, eggs, balls', icon: 'friedegg', kind: 'tubs', count: 9 }, { name: 'Seafood', icon: 'prawn', kind: 'tubs', count: 9 }],
  soup: 'mala', words: { mine: 'My mala', go: 'Chiller', finish: 'Cook it', holds: 'bowl' }, sign: '#131214',
  scene: { files: 'hideout', layout: layouts.hideout, mall: '#77797d', tag: '#d92419', dish: { out: '#1b1a1d', in: '#1b1a1d', rim: '#c3221a' } },
};
