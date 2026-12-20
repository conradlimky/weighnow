// The dessert cup goes with you after you make it: node tests/carry.mjs [shop]
import { chromium } from 'playwright-core'; import sharp from 'sharp';
const id = process.argv[2] ?? 'ocd', S = new URL('./shots/', import.meta.url).pathname, b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), VIEWS = [['walk', { at: 'walk' }], ['bay', { at: 'bay', bay: 1 }], ['scale', { at: 'scale' }], ['table', { at: 'table' }]];
const run = async ([n, w, h]) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 }), p = await c.newPage(); p.on('pageerror', (e) => console.log(n, e.message));
  await p.goto('http://localhost:5190/?stats'); await p.locator(`[data-shop="${id}"]`).click(); await p.locator('.shutter').waitFor({ state: 'detached', timeout: 60000 }); await p.evaluate(() => window.engine.setView({ at: 'treat' })); await p.waitForTimeout(1200);
  for (const t of ['Strawberry ice cream', 'Strawberry ice cream', 'Mango popping pearls', 'Grass jelly']) { await p.getByRole('button', { name: 'Add ' + t }).click(); await p.waitForTimeout(150); }
  for (const [v, to] of VIEWS) { await p.evaluate((q) => window.engine.setView(q), to); await p.waitForTimeout(v === 'table' ? 5000 : 2500); await p.screenshot({ path: `${S}carry-${n}-${v}.png` }); const d = await p.evaluate(() => { const e = window.engine, q = e.sweet.position.clone().project(e.cam); return [q.x, q.y].map((k) => +k.toFixed(2)); }); console.log(n, v, 'cup on screen at', d.join(', '), Math.abs(d[0]) < 0.95 && Math.abs(d[1]) < 0.95 ? 'ok' : 'OFF SCREEN'); }
  await c.close();
};
await Promise.all([['laptop', 1280, 800], ['phone', 390, 844]].map(run)); await b.close();
const t = []; for (const [i, [v]] of VIEWS.entries()) { t.push({ input: await sharp(`${S}carry-laptop-${v}.png`).resize(800, 500).toBuffer(), left: (i % 2) * 800, top: (i >> 1) * 500 }, { input: await sharp(`${S}carry-phone-${v}.png`).resize(231, 500).toBuffer(), left: 1600 + (i % 2) * 231, top: (i >> 1) * 500 }); }
await sharp({ create: { width: 2062, height: 1000, channels: 3, background: '#000' } }).composite(t).jpeg({ quality: 88 }).toFile(S + 'carry.jpg');
