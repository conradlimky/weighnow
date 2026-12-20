import { hideout, pick as order } from './hideout';
import { layouts } from './layouts';
import type { Shop } from './types';

// Each shop fills its chiller from the shared list of weights, with what its own photos and menus show. No baby octopus, pig blood or mussels: none of them showed any.
const base = { level: 'mala' as const, spice: hideout.spice, fry: [] as string[], words: { mine: 'My malatang', go: 'Chiller', finish: 'Cook it', holds: 'bowl' as const } };

export const yangguofu: Shop = { ...base,
  id: 'yang-guo-fu', name: 'Yang Guo Fu', outlet: 'Bugis+',
  pricing: { per100g: 2.88, minGrams: 0, service: 0, gst: 0 }, priceChecked: '2024', priceNote: 'S$2.88 per 100 g at Bugis+ (2024 figure), soup included. Other outlets charge up to S$3.18.',
  ingredients: order('napa bokchoy beansprout enoki shiitake woodear lotus potato corn', 'instant glass purplenoodle ricecake beancurd puff taukwa youtiao cheesetofu', 'beef lamb porkbelly spam sausage quail chicken friedegg fishball', 'prawn squid crab cuttle shrimpball fishtofu roeball clam kelp'),
  sections: [{ name: 'Leafy greens', icon: 'napa', kind: 'tubs', count: 9 }, { name: 'Tofu, noodles', icon: 'instant', kind: 'tubs', count: 9 }, { name: 'Meat, eggs, balls', icon: 'lamb', kind: 'tubs', count: 9 }, { name: 'Seafood', icon: 'prawn', kind: 'tubs', count: 9 }],
  soup: 'bone', soups: [
    { id: 'bone', name: 'Spicy beef bone broth', extra: 0, colour: '#f6dcae' },
    { id: 'tomato', name: 'Sweet and sour tomato', extra: 0, colour: '#e2552c' },
    { id: 'tomyum', name: 'Tom yum', extra: 0, colour: '#e27a3c' },
    { id: 'collagen', name: 'Collagen chicken', note: 'Not spicy', extra: 0, colour: '#efdcb4' },
    { id: 'mix', name: 'Spicy mix', note: 'Dry, with sesame and peanuts', extra: 0, colour: '#9a4a1c', dry: true, glaze: '#f0b184' }],
  spicySoups: ['bone', 'tomyum', 'mix'], sign: '#ffffff',
  scene: { files: 'yangguofu', layout: layouts.yangguofu, mall: '#77746f', tag: '#e4581c', dish: { out: '#e8681f', in: '#f07a2e', rim: '#ffffff' } },
};
export const gongyuan: Shop = { ...base,
  id: 'gong-yuan', name: 'Gong Yuan', outlet: 'AMK Hub',
  pricing: { per100g: 3.28, minGrams: 280, service: 0, gst: 0 }, priceChecked: '2026-12-18', priceNote: 'S$3.28 per 100 g, 280 g minimum, soup included.',
  ingredients: order('bokchoy broccoli lettuce carrot lotus potato kingoyster enoki woodear', 'beancurd puff taukwa cheesetofu frozentofu ricecake glass instant spinach', 'porkbelly beef lamb chicken quail sausage spam dumpling fishball', 'fishslice prawn cuttle shrimpball crab squid fishtofu roeball kelp'),
  sections: [{ name: 'Vegetables', icon: 'broccoli', kind: 'tubs', count: 9 }, { name: 'Tofu, noodles', icon: 'beancurd', kind: 'tubs', count: 9 }, { name: 'Meat, balls', icon: 'porkbelly', kind: 'tubs', count: 9 }, { name: 'Seafood', icon: 'prawn', kind: 'tubs', count: 9 }],
  soup: 'mala', soups: [
    { id: 'mala', name: 'Ma la soup', extra: 0, colour: '#c2451f' },
    { id: 'pickled', name: 'Pickled vegetable', extra: 0, colour: '#d9c262' },
    { id: 'sourbone', name: 'Hot and sour pork bone', extra: 0, colour: '#dd7433' },
    { id: 'garden', name: 'Garden vegetable', note: 'Vegetarian', extra: 0, colour: '#cdbd6a' },
    { id: 'bone', name: 'Pork bone', note: 'Not spicy', extra: 0, colour: '#eedfc0' },
    { id: 'tomato', name: 'Tomato', note: 'Not spicy', extra: 0, colour: '#e2552c' },
    { id: 'sourmix', name: 'Hot and sour mala', note: 'Dry', extra: 0, colour: '#8f2a12', dry: true, glaze: '#f0a27c' },
    { id: 'sesame', name: 'Chinese sesame', note: 'Dry, contains peanut', extra: 0, colour: '#b98a4e', dry: true, glaze: '#ecc894' }],
  spicySoups: ['mala', 'sourbone', 'sourmix', 'sesame'], sign: '#6b665e',
  scene: { files: 'gongyuan', layout: layouts.gongyuan, mall: '#8f8a82', tag: '#1d2740', dish: { out: '#19181a', in: '#1d1c1e', rim: '#f0b53a' } },
};
export const zhangliang: Shop = { ...base,
  id: 'zhang-liang', name: 'Zhang Liang', outlet: 'Bugis Junction',
  pricing: { per100g: 2.98, minGrams: 300, service: 0, gst: 0 }, priceChecked: '2026-12-19', priceNote: 'S$2.98 per 100 g at Bugis Junction, 300 g minimum, soup included. Some lists say S$3.08.',
  ingredients: order('enoki shiitake woodear bokchoy broccoli okra pumpkin lotus potato', 'fishtofu puff cheesetofu beancurd instant purplenoodle udon ricecake glass', 'lamb beef porkbelly sausage spam chicken friedegg quail dumpling', 'crab scallop roeball shrimpball cuttle prawn squid fishslice kelp'),
  sections: [{ name: 'Vegetables', icon: 'enoki', kind: 'tubs', count: 9 }, { name: 'Tofu, noodles', icon: 'fishtofu', kind: 'tubs', count: 9 }, { name: 'Meat, eggs', icon: 'beef', kind: 'tubs', count: 9 }, { name: 'Seafood', icon: 'crab', kind: 'tubs', count: 9 }],
  soup: 'mala', soups: [
    { id: 'mala', name: 'Spicy mala', extra: 0, colour: '#c2451f' },
    { id: 'tomato', name: 'Tomato', note: 'Not spicy', extra: 0, colour: '#e2552c' },
    { id: 'mushroom', name: 'Mushroom', note: 'Not spicy', extra: 0, colour: '#b98a50' },
    { id: 'tomyum', name: 'Tom yum', extra: 0, colour: '#e27a3c' }],
  spicySoups: ['mala', 'tomyum'], sign: '#ffffff',
  scene: { files: 'zhangliang', layout: layouts.zhangliang, mall: '#5c5b5d', tag: '#f05a1e', dish: { out: '#1d1b1c', in: '#f0611f', sides: 8 } },
};

// Built from customers' 2026 photos of the outlet. Seen in them: every vegetable here, the tofu and noodles, the chicken, intestine, sausage, meatballs, prawn, crab stick and fish tofu.
export const ocd: Shop = { ...base,
  id: 'ocd', name: 'OCD Malahotpot', outlet: '321 Clementi',
  pricing: { per100g: 2.88, minGrams: 0, service: 0, gst: 0 }, priceChecked: '2026-12-19', priceNote: 'S$2.88 per 100 g, no GST or service charge. The free-flow station is S$1 flat.',
  ingredients: order('bokchoy broccoli cauliflower enoki oystermush woodear lotus potato corn', 'puff beancurd taukwa cheesetofu konjac ricecake instant spinach quail', 'beef lamb porkbelly chicken intestine sausage meatball spam fishball', 'prawn crab fishtofu fishslice squid cuttle shrimpball roeball kelp').map((i) => (i.id === 'chicken' ? { ...i, name: 'Orleans chicken' } : i)),
  sections: [{ name: 'Vegetables', icon: 'cauliflower', kind: 'tubs', count: 9 }, { name: 'Tofu, noodles', icon: 'konjac', kind: 'tubs', count: 9 }, { name: 'Meat, balls', icon: 'beef', kind: 'tubs', count: 9 }, { name: 'Seafood', icon: 'prawn', kind: 'tubs', count: 9 }],
  soup: 'classic', soups: [
    { id: 'classic', name: 'Classic hot pot', note: 'Bold and spicy', extra: 0, colour: '#c2451f' },
    { id: 'malatang', name: 'Old-school malatang', extra: 0, colour: '#d9793c' },
    { id: 'sourcab', name: 'Golden sour cabbage', extra: 0, colour: '#d9c262' },
    { id: 'laksa', name: 'Laksa', extra: 0, colour: '#e89a4c' },
    { id: 'bone', name: 'Rich bone broth', note: 'Not spicy', extra: 0, colour: '#eedfc0' },
    { id: 'tomato', name: 'Tomato', note: 'Not spicy', extra: 0, colour: '#e2552c' },
    { id: 'mushroom', name: 'Wild mushroom', note: 'Not spicy', extra: 0, colour: '#b98a50' },
    { id: 'fishmaw', name: 'Fish maw chicken', note: 'Not spicy', extra: 0, colour: '#efd48a' },
    { id: 'stir', name: 'Spicy stir-fried pot', note: 'Dry', extra: 0, colour: '#7c1d10', dry: true, glaze: '#f0ab84' },
    { id: 'ban', name: 'Dry-tossed mala ban', note: 'Dry', extra: 0, colour: '#8f2a12', dry: true, glaze: '#f0a27c' },
    { id: 'sesame', name: 'Classic sesame sauce', note: 'Dry', extra: 0, colour: '#b98a4e', dry: true, glaze: '#ecc894' }],
  spicySoups: ['classic', 'malatang', 'laksa', 'stir', 'ban'], sign: '#e5521f',
  treat: { name: 'Dessert bar', price: 1, paper: '#ea6a2c', items: [ // the first six are the wells in order, then the machine
    { id: 'icecream', name: 'Strawberry ice cream', colour: '#f7a8b8', shape: 'cream' }, { id: 'grassjelly', name: 'Grass jelly', colour: '#2a1f1a', shape: 'cube' }, { id: 'beancurd', name: 'Strawberry beancurd', colour: '#f6b2ba', shape: 'slab' }, { id: 'redbean', name: 'Red bean', colour: '#6b1f1a', shape: 'bean' }, { id: 'osmanthus', name: 'Osmanthus jelly', colour: '#f3c04a', shape: 'cube' }, { id: 'mangopearl', name: 'Mango popping pearls', colour: '#ff9f22', shape: 'pearl' }, { id: 'peanut', name: 'Peanuts', colour: '#d3a05a', shape: 'crumb' }] },
  scene: { files: 'ocd', layout: layouts.ocd, mall: '#8d8a86', tag: '#e5521f', dish: { out: '#df4a22', in: '#f8f3ea' } },
};
// The stall as rebuilt in 2024. Photos show the vegetables, mushrooms, balls, sausage, luncheon meat and noodles; the menu lists what can be fried first.
export const piaoxiang: Shop = { ...base,
  id: 'piao-xiang', name: 'Piao Xiang Mala', outlet: '313@somerset',
  pricing: { per100g: 2.9, minGrams: 0, service: 0, gst: 0 }, priceChecked: '2025', priceNote: 'S$2.90 per 100 g, from recent customer posts. Others quote S$2.68, so check at the stall.',
  ingredients: order('napa bokchoy broccoli cauliflower okra carrot lotus potato babycorn', 'enoki shiitake kingoyster woodear beancurd cheesetofu puff taukwa frozentofu', 'beef lamb porkbelly chicken spam sausage meatball fishball quail', 'prawn squid fishslice crab fishtofu cuttle instant udon glass'),
  sections: [{ name: 'Vegetables', icon: 'napa', kind: 'tubs', count: 9 }, { name: 'Mushrooms, tofu', icon: 'shiitake', kind: 'tubs', count: 9 }, { name: 'Meat, balls', icon: 'spam', kind: 'tubs', count: 9 }, { name: 'Seafood, noodles', icon: 'prawn', kind: 'tubs', count: 9 }],
  soup: 'xiangguo', soups: [
    { id: 'xiangguo', name: 'Mala xiang guo', note: 'Stir-fried, dry', extra: 0, colour: '#7c1d10', dry: true, glaze: '#f0ab84' },
    { id: 'tang', name: 'Mala tang', note: 'In soup', extra: 0, colour: '#c2451f' }],
  spicySoups: ['xiangguo', 'tang'], spice: ['Mild', 'Medium', 'Spicy', 'Extra spicy'], fry: ['fishslice', 'spam', 'cheesetofu', 'potato', 'sausage', 'meatball', 'lotus'], sign: '#c8132c',
  words: { ...base.words, mine: 'My mala', go: 'Ingredients' },
  scene: { files: 'piaoxiang', layout: layouts.piaoxiang, mall: '#8f4a34', tag: '#c8132c', dish: { out: '#f2efe9', in: '#ffffff' } },
};
