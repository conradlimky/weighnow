// Close look at a shop's dessert station: node tests/treat.mjs [shop]
import { chromium } from 'playwright-core'; import sharp from 'sharp';
const id = process.argv[2] ?? 'ocd', S = new URL('./shots/', import.meta.url).pathname, b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const run = async ([n, w, h]) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 }), p = await c.newPage(); p.on('pageerror', (e) => console.log(n, e.message));
  await p.goto('http://localhost:5190/?stats'); await p.locator(`[data-shop="${id}"]`).click(); await p.locator('.shutter').waitFor({ state: 'detached', timeout: 60000 }); await p.evaluate(() => window.engine.setView({ at: 'treat' })); await p.waitForTimeout(1200);
  for (const t of ['Strawberry ice cream', 'Strawberry ice cream', 'Mango popping pearls', 'Grass jelly', 'Red bean', 'Peanuts']) { await p.getByRole('button', { name: 'Add ' + t }).click(); await p.waitForTimeout(200); } await p.waitForTimeout(1200); await p.screenshot({ path: `${S}treat-${n}.png` });
  await p.evaluate(() => window.engine.setView({ at: 'table' })); await p.waitForTimeout(6000); await p.screenshot({ path: `${S}treat-${n}-table.png` }); await c.close();
};
await Promise.all([['laptop', 1280, 800], ['phone', 390, 844]].map(run)); await b.close();
const t = []; for (const [f, w, x, y] of [['laptop', 960, 0, 0], ['laptop-table', 960, 0, 600], ['phone', 555, 960, 0], ['phone-table', 555, 1515, 0]]) t.push({ input: await sharp(`${S}treat-${f}.png`).resize(w, w === 960 ? 600 : 1200).toBuffer(), left: x, top: y });
await sharp({ create: { width: 2070, height: 1200, channels: 3, background: '#000' } }).composite(t).jpeg({ quality: 88 }).toFile(S + 'treat.jpg');
