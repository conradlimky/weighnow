import PLAN from './buffet.json';
import { layouts } from './layouts';
import type { Ingredient, Shop } from './types';

// One pour or one spoonful each. All portion weights are our own estimates.
const yog = (list: [string, string, string][]): Ingredient[] => list.map(([id, name, colour]) => ({ id, name, colour, cat: 'yog', pour: 'yoghurt', min: 15, max: 25 }));
const sauce = (list: [string, string, string][]): Ingredient[] => list.map(([id, name, colour]) => ({ id, name, colour, cat: 'sauce', pour: 'sauce', min: 8, max: 16 }));
const T: Record<string, [string, number, number, number]> = { // name, grams from, grams to, pieces
  strawberry: ['Strawberries', 18, 30, 2], mango: ['Mango cubes', 18, 30, 4], blueberry: ['Blueberries', 14, 24, 6], kiwi: ['Kiwi', 18, 30, 2], banana: ['Banana', 16, 28, 3], compote: ['Mixed berry compote', 16, 28, 1],
  nata: ['Nata de coco', 16, 26, 5], cocojelly: ['Coconut jelly', 16, 26, 4], mangopearl: ['Mango popping pearls', 15, 25, 8], passionpearl: ['Passionfruit popping boba', 15, 25, 8],
  mochi: ['Mochi', 12, 20, 5], pinkmochi: ['Pink mochi', 12, 20, 5], dough: ['Cookie dough', 8, 14, 3], brownie: ['Brownie', 8, 14, 2], cookie: ['Cookie cake', 8, 14, 1], crumble: ['Biscuit crumbs', 8, 14, 5], buttons: ['Chocolate buttons', 8, 14, 6],
  milkball: ['Want Want milk balls', 5, 9, 5], kunafa: ['Pistachio kunafa', 10, 18, 1], wafer: ['So Shiok wafer', 4, 8, 1], granola: ['KitKat granola', 8, 14, 3], almond: ['Almond flakes', 5, 10, 7], popcandy: ['Popping candy', 4, 8, 9], cinnamelt: ['Cinna-Bom-Melts', 10, 18, 1], macadamia: ['Coconut macadamia cookies', 8, 14, 1],
  grapes: ['Shine Muscat grapes', 18, 30, 3], pistnut: ['Toasted pistachio', 6, 12, 8], stickyrice: ['Thai sticky rice', 14, 24, 1], chocchips: ['Chocolate chips', 6, 12, 9], coconut: ['Toasted coconut flakes', 3, 7, 6],
  watermelon: ['Watermelon and fresh mint', 18, 30, 4], pineapple: ['Pineapple', 18, 30, 5], lychee: ['Lychee', 18, 30, 3], caramelbanana: ['Bananas in caramel', 18, 30, 3],
  strawmochi: ['Strawberry mochi', 10, 18, 7], mangomochi: ['Mango mochi', 10, 18, 7], kiwipearl: ['Kiwi fruit pearls', 15, 25, 8], strawpearl: ['Strawberry fruit pearls', 15, 25, 8],
  malteser: ['Maltesers', 8, 14, 5], soil: ['Chocolate soil', 5, 10, 1], pretzel: ['Dark chocolate pretzels', 8, 14, 4], milkdrops: ['Milk chocolate drops', 6, 12, 9], zebra: ['Zebra coconut', 3, 7, 6],
  cornflake: ['Cornflake crunch', 5, 10, 6], cashew: ['Honey roasted cashews', 8, 14, 5], almondbits: ['Almonds', 5, 10, 8],
  waferroll: ['Wafer rolls', 6, 10, 2], oreo: ['Oreo bits', 7, 13, 6], honeystars: ['Honey stars', 3, 6, 7], marshmallow: ['Mini marshmallows', 3, 6, 6], sourcandy: ['Sour candy', 8, 14, 4], redbean: ['Red beans', 14, 24, 1],
  icedgems: ['Iced Gems', 6, 12, 6], cococrunch: ['Coco crunch', 3, 7, 8], chia: ['Chia seeds', 2, 5, 1], walnut: ['Walnuts', 6, 12, 5],
  grapepearl: ['Grape bursts', 15, 25, 8], chendol: ['White chendol', 14, 24, 5], pocky: ['Pocky crunch', 5, 10, 9], sprinkles: ['Sprinkles', 2, 5, 1], redvelvet: ['Red velvet', 8, 14, 2],
};
const tops = (s: string, as: Record<string, string> = {}): Ingredient[] => s.split(' ').map((id) => { const [name, min, max, bits] = T[id]; return { id, name: as[id] ?? name, cat: 'top', min, max, bits }; });
/** The tab picture for a stop, where its first bowl is too dark or unclear at that size. */
const ICON: Record<string, Record<string, string>> = {
  yochi: { Fruits: 'kiwi', Chocolate: 'buttons', 'Cookies & cake': 'cookie', Sauces: 'raspberry' }, yogeek: { Sauces: 'pistachio' },
  sogurt: { 'Fruits & compotes': 'mango', Crunch: 'sprinkles', 'Warm bakes': 'cinnamelt', Sauces: 'caramel' }, ahcai: { 'Fruit & seeds': 'blueberry', Sweets: 'sourcandy', 'Biscuits & chocolate': 'waferroll' },
};
/** Dessert shops are buffets: a wall of froyo machines (one area), then one stop per kind of topping round a long island (another).
 * The order is fixed in buffet.json, which Blender reads too, so the counters it builds hold the same things. */
const buffet = (shop: Shop): Shop => {
  const plan = PLAN[shop.scene.files as keyof typeof PLAN], by = new Map(shop.ingredients.map((g) => [g.id, g])), list = [...plan.machines.flat(), ...plan.island.flatMap((c) => c.items)];
  if (list.length !== by.size || list.some((id) => !by.has(id))) throw new Error(`buffet.json does not match ${shop.id}`);
  return { ...shop, ingredients: list.map((id) => by.get(id)!), sections: [...plan.machines.map((l) => ({ name: shop.words.go, icon: l[0], kind: 'spouts' as const, count: l.length, area: 'froyo' })), ...plan.island.map((c) => ({ name: c.name, icon: ICON[shop.scene.files]?.[c.name] ?? c.items[0], kind: 'bowls' as const, count: c.items.length, area: 'island' }))] };
};
const base = { level: 'dessert' as const, soups: [], spicySoups: [], spice: [], fry: [], outlet: '' };

export const yochi: Shop = buffet({ ...base,
  id: 'yo-chi', name: 'Yo-Chi', outlet: 'Orchard Central',
  pricing: { per100g: 3.5, minGrams: 0, service: 0, gst: 0 }, priceChecked: '2026-12-18', priceNote: 'S$3.50 per 100 g.',
  ingredients: [
    ...yog([['tart', 'Signature Tart', '#fbf3e6'], ['ymango', 'Mango', '#ffc04a'], ['ycoconut', 'Coconut', '#fffdf6'], ['acai', 'Açaí', '#5c2747'], ['cookiescream', 'Cookies & Cream', '#cfc6bd'], ['butterscotch', 'Salted Butterscotch', '#dca363'], ['ystrawberry', 'Strawberry Cream', '#f7a3b4'], ['matcha', 'Matcha', '#a6bd62'], ['vanilla', 'Classic Vanilla', '#fbe9bd'], ['chocolate', 'Chocolate', '#6b3f28'], ['taro', 'Taro', '#b9a0d2']]),
    ...sauce([['darksauce', 'Dark chocolate sauce', '#2e140a'], ['milksauce', 'Milk chocolate sauce', '#6a3a1e'], ['whitesauce', 'White chocolate sauce', '#f3e6cc'], ['nutella', 'Nutella', '#3c1d0e'], ['pistachio', 'Pistachio', '#8fa04a'], ['dubai', 'Dubai chocolate', '#6f7d34'], ['biscoffspread', 'Biscoff spread', '#a8642a'], ['raspberry', 'Raspberry coulis', '#a3123a']]),
    ...tops('watermelon kiwi pineapple strawberry lychee caramelbanana mangopearl strawmochi kiwipearl mangomochi strawpearl malteser soil buttons pretzel milkdrops zebra brownie dough oreo cookie cornflake cashew crumble almondbits', { kiwi: 'Kiwi fruit', mangopearl: 'Mango fruit pearls', buttons: 'Mini M&Ms', brownie: 'Chocolate fudge brownie', dough: 'Choc chip cookie dough', oreo: 'Oreos', cookie: 'Chocolate chunk cookie cake' })],
  sections: [{ name: 'Yoghurt', icon: 'tart', kind: 'spouts', count: 6 }, { name: 'More, sauces', icon: 'matcha', kind: 'spouts', count: 6 }, { name: 'Fruit, jelly', icon: 'strawberry', kind: 'bowls', count: 9 }, { name: 'Mochi, crunch', icon: 'mochi', kind: 'bowls', count: 9 }],
  words: { mine: 'My yochi', go: 'Froyo', finish: 'Find a table', holds: 'cup' }, sign: '#ffffff',
  scene: { files: 'yochi', layout: layouts.yochi, mall: '#6b6967', tag: '#8c3f1f', dish: { out: '#f7f5f1', in: '#ffffff' } },
});
export const sogurt: Shop = buffet({ ...base,
  id: 'sogurt', name: 'Sogurt', outlet: 'One Holland Village',
  pricing: { per100g: 3.6, minGrams: 0, service: 0, gst: 0 }, priceChecked: '2026-12-19', priceNote: 'S$3.60 per 100 g, the same for every flavour and topping.',
  ingredients: [
    ...yog([['og', 'OG Original Tart', '#fcf5ea'], ['apple', 'OG Green Apple Tart', '#d5e28e'], ['starry', 'Strawberry Tart', '#f58ea2'], ['og2', 'OG Original Tart', '#fcf5ea'], ['peach', 'Peach Mango Tart', '#ffb765'], ['ogchoc', 'OG Chocolate', '#6b3f28'], ['guava', 'Pink Guava Sorbet', '#ff8f86'], ['acai', 'Açaí', '#5c2747'], ['matcha', 'Matcha', '#a6bd62'], ['blacksesame', 'Black Sesame', '#6f6b6c']]),
    ...sauce([['choctap', 'Warm chocolate', '#3c1d0e'], ['caramel', 'Salted caramel', '#b8691f'], ['magicshell', 'Dark chocolate magic shell', '#24110a'], ['biscoffsauce', 'Biscoff drizzle', '#a8642a'], ['cheesecake', 'Cheesecake drizzle', '#f6ecd2']]),
    ...tops('strawberry blueberry banana compote mango passionpearl grapepearl chendol mochi pinkmochi', { banana: 'Butterscotch bananas', compote: 'Wild berry compote', mango: 'Tropical fruit compote', passionpearl: 'Passionfruit bursts', mochi: 'Mini mochi', pinkmochi: 'Heart marshmallows' }),
    ...tops('kunafa crumble coconut pocky pretzel popcandy sprinkles brownie redvelvet cinnamelt macadamia milkball', { kunafa: 'Kunafa crunch', crumble: 'Biscoff crumble', coconut: 'Toasted coconut', pretzel: 'Salted caramel pretzel crunch', brownie: 'Warm brownies', redvelvet: 'Warm red velvet', milkball: 'White chocolate buttons' })],
  sections: [],
  words: { mine: 'My sogurt', go: 'Froyo', finish: 'Find a table', holds: 'cup' }, sign: '#b4482c',
  scene: { files: 'sogurt', layout: layouts.sogurt, mall: '#8b847a', tag: '#b4532f', dish: { out: '#ffd23e', in: '#fff3c4' } },
});
export const yogeek: Shop = buffet({ ...base,
  id: 'yogeek', name: 'Yogeek', outlet: 'Haji Lane',
  pricing: { per100g: 4.5, minGrams: 0, service: 0, gst: 0 }, priceChecked: '2026-12-18', priceNote: 'S$4.50 per 100 g. Greek froyo; the four flavours rotate.',
  ingredients: [
    ...yog([['og', 'OG Greek', '#fbf6ec'], ['biscoff', 'Biscoff', '#c98a4b'], ['gmango', 'Mango', '#ffbf3f'], ['acai', 'Açaí', '#5c2747']]),
    ...sauce([['pistachio', 'Pistachio', '#8fa04a'], ['hazelnut', 'Hazelnut cocoa', '#4a2414'], ['pbutter', 'Protein peanut butter', '#b9773a'], ['biscoffsauce', 'Biscoff sauce', '#a8642a'], ['whitechoc', 'White chocolate', '#f3e6cc'], ['darkchoc', 'Dark chocolate', '#2e140a']]),
    ...tops('strawberry mango banana grapes blueberry kunafa dough cookie brownie stickyrice oreo', { banana: 'Salted caramel banana', mango: 'Mango', kunafa: 'Pistachio kunafa', dough: 'Scoopable cookie', cookie: 'Chocolate banana bread', brownie: 'Brownie bites', oreo: 'Oreo crumbs' }), ...tops('granola coconut chocchips pistnut walnut', { granola: 'Protein granola', chocchips: 'Cocoa nibs', coconut: 'Coconut flakes' })],
  sections: [{ name: 'Froyo, sauces', icon: 'og', kind: 'spouts', count: 6 }, { name: 'Sauces', icon: 'pbutter', kind: 'spouts', count: 4 }, { name: 'Fruit, bakes', icon: 'grapes', kind: 'bowls', count: 9 }, { name: 'Crunch', icon: 'granola', kind: 'bowls', count: 5 }],
  words: { mine: 'My yogeek', go: 'Froyo', finish: 'Sit outside', holds: 'cup' }, sign: '#ffffff',
  scene: { files: 'yogeek', layout: layouts.yogeek, mall: '#8f8a84', tag: '#1f3f8f', dish: { out: '#ffffff', in: '#f4f6fb', rim: '#1f3f8f' } },
});
export const ahcai: Shop = buffet({ ...base,
  id: 'ah-cai', name: 'Ah Cai', outlet: '*SCAPE',
  pricing: { per100g: 3.68, minGrams: 0, service: 0, gst: 0 }, priceChecked: '2026-12-18', priceNote: 'S$3.68 per 100 g. Açaí and ice cream are dairy-free. Eight sauces in all; these four are the ones named.',
  ingredients: [
    ...yog([['acai', 'Organic Açaí', '#5c2747'], ['soy', 'Soy ice cream', '#f3e7cf'], ['acai2', 'Organic Açaí', '#5c2747'], ['darkchocice', 'Dark chocolate ice cream', '#4a2618']]),
    ...sauce([['matchasauce', 'Matcha', '#8fae4a'], ['pistachio', 'Pistachio', '#8fa04a'], ['cookiebutter', 'Cookie butter', '#b8763a'], ['whitechoc', 'White chocolate', '#f3e6cc']]),
    ...tops('strawberry blueberry chia marshmallow sourcandy icedgems dough granola cornflake cococrunch crumble oreo waferroll chocchips', { dough: 'Cookie dough', granola: 'Granola', cornflake: 'Cornflakes', crumble: 'Lotus crumble', chocchips: 'Choco chips' })],
  sections: [{ name: 'Açaí, ice cream', icon: 'acai', kind: 'spouts', count: 6 }, { name: 'Sauces', icon: 'honey', kind: 'spouts', count: 4 }, { name: 'Fruit, sweets', icon: 'marshmallow', kind: 'bowls', count: 9 }, { name: 'Crunch', icon: 'waferroll', kind: 'bowls', count: 9 }],
  words: { mine: 'My ah cai', go: 'Açaí', finish: 'Take it to the atrium', holds: 'cup' }, sign: '#ffffff',
  scene: { files: 'ahcai', layout: layouts.ahcai, mall: '#8a8784', tag: '#104225', dish: { out: '#ffffff', in: '#f7f2ee' } },
});
