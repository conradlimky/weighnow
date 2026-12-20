// Turns Blender output in art/build into small web files in public/assets.
// Run Blender first (see README), then: npm run art
import { NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { dedup, meshopt, prune, simplifyPrimitive, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import { existsSync, mkdirSync, statSync } from 'node:fs';
const B = new URL('./build/', import.meta.url).pathname, O = new URL('../public/assets/', import.meta.url).pathname;
mkdirSync(O, { recursive: true });
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const kb = (f) => console.log(f.padEnd(26), (statSync(O + f).size / 1024).toFixed(0) + ' KB');
const tris = (d) => d.getRoot().listMeshes().reduce((s, m) => s + m.listPrimitives().reduce((q, p) => q + p.getIndices().getCount() / 3, 0), 0);
async function glb(src, out, target, opts = {}, error = 0.04) {
  const doc = await io.read(B + src); await doc.transform(weld());
  if (target) for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
    const n = p.getIndices().getCount() / 3, t = typeof target === 'function' ? target(m.getName()) : target; if (n > t) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: t / n, error, lockBorder: false });
  }
  await doc.transform(prune({ keepAttributes: true }), dedup(), meshopt({ encoder: MeshoptEncoder, level: 'high', ...opts })); await io.write(O + out, doc); console.log(tris(doc), 'tris'); kb(out);
}
async function webp(src, out, size, quality) { await sharp(B + src, { limitInputPixels: false }).resize(size, size, { kernel: 'lanczos3' }).webp({ quality, effort: 6, smartSubsample: true }).toFile(O + out); kb(out); }
const KEEP = { lotus: 400, corn: 900, konjac: 700, tako: 260 }; // simplifying these further loses their holes or their shape
if ((!process.argv[2] || process.argv[2] === 'food') && existsSync(B + 'food_raw.glb')) {
  await glb('food_raw.glb', 'food.glb', 900); await glb('food_raw.glb', 'food-lite.glb', (n) => KEEP[n] ?? 240, {}, 0.09);
  const SIMPLE = /^(quail|fishball|cuttle|shrimpball|blood|cheesetofu|puff|frozentofu|chicken|fishtofu|spam|potato|crab|ricecake|fishslice)/;
  await glb('food_raw.glb', 'food-tub.glb', (n) => KEEP[n] ?? (SIMPLE.test(n) ? 70 : 170), {}, 0.3);
  await webp('food_color.png', 'food.webp', 2048, 84); await webp('food_color.png', 'food-lite.webp', 1024, 84); await webp('food_rough.png', 'food-rough.webp', 512, 80);
}
if ((!process.argv[2] || process.argv[2] === 'toppings') && existsSync(B + 'toppings_raw.glb')) { // dessert toppings
  await glb('toppings_raw.glb', 'toppings.glb', 700); await glb('toppings_raw.glb', 'toppings-lite.glb', 200, {}, 0.09); await glb('toppings_raw.glb', 'toppings-tub.glb', (n) => (/^(strawberry|banana|kiwi|wafer|kunafa|cinnamelt|compote|coconut|sourcandy|waferroll|stickyrice)/.test(n) ? 120 : 64), {}, 0.3);
  await webp('toppings_color.png', 'toppings.webp', 2048, 84); await webp('toppings_color.png', 'toppings-lite.webp', 1024, 84); await webp('toppings_rough.png', 'toppings-rough.webp', 512, 80);
}
// Rooms. The mall outside is shared by every shop. Name shops on the command line to redo only those.
const only = process.argv.slice(2);
for (const s of ['mall', 'hideout', 'yangguofu', 'gongyuan', 'zhangliang', 'yochi', 'sogurt', 'yogeek', 'ahcai', 'ocd', 'piaoxiang']) if (existsSync(`${B}${s}_raw.glb`) && (!only.length || only.includes(s))) {
  await glb(s + '_raw.glb', s + '.glb', 0, { quantizeColor: 12, quantizePosition: 16, quantizeTexcoord: 14 }); const big = s === 'mall' ? 2048 : 4096;
  for (const n of ['room', 'props']) { await webp(`${s}_${n}.png`, `${s}-${n}.webp`, big, 80); await webp(`${s}_${n}.png`, `${s}-${n}-lite.webp`, big / 2, 80); }
}
if (existsSync(B + 'blob_raw.glb')) await glb('blob_raw.glb', 'blob.glb', 0);
if (existsSync(B + 'icons-toppings.png')) { await sharp(B + 'icons-toppings.png').resize(864).webp({ quality: 86, alphaQuality: 90, effort: 6 }).toFile(O + 'icons-toppings.webp'); kb('icons-toppings.webp'); }
if (existsSync(B + 'icons.png')) { await sharp(B + 'icons.png').resize(768).webp({ quality: 86, alphaQuality: 90, effort: 6 }).toFile(O + 'icons.webp'); kb('icons.webp'); }
for (const shop of ['hideout', 'yangguofu', 'gongyuan', 'zhangliang', 'ocd', 'piaoxiang']) if (existsSync(`${B}soup_${shop}_0a.png`)) { // as many soups as were rendered
  let n = 0; while (existsSync(`${B}soup_${shop}_${n}a.png`)) n++;
  const t = []; for (let k = 0; k < n; k++) for (const [r, l] of [[0, 'a'], [1, 'b']]) t.push({ input: await sharp(`${B}soup_${shop}_${k}${l}.png`).resize(256).toBuffer(), left: k * 256, top: r * 256 });
  await sharp({ create: { width: n * 256, height: 512, channels: 4, background: '#0000' } }).composite(t).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(`${O}soups-${shop}.webp`); kb(`soups-${shop}.webp`);
}
