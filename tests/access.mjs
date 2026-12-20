// Screens with the accessibility settings on, and a sideways phone: node tests/access.mjs [shop]
import { chromium } from 'playwright-core'; const id = process.argv[2] ?? 'yo-chi', S = new URL('./shots/', import.meta.url).pathname;
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const [n, w, h, set] of [['big', 390, 844, { big: true, lefty: true, bold: true }], ['calm', 1280, 800, { calm: true, big: true }], ['side', 844, 390, {}], ['small', 320, 568, {}]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 900, hasTouch: w < 900 }), p = await c.newPage(); p.on('pageerror', (e) => console.log(n, e.message)); let i = 0; const shot = () => p.screenshot({ path: `${S}access-${n}-${i++}.png` });
  await p.goto('http://localhost:5190'); await p.evaluate((s) => localStorage.setItem('weighnow.settings.v1', JSON.stringify(s)), set); await p.reload(); await p.waitForTimeout(1500); await shot();
  if (!(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))) console.log(n, 'menu scrolls sideways');
  await p.goto('http://localhost:5190/?stats'); await p.locator(`[data-shop="${id}"]`).click(); await p.locator('.shutter').waitFor({ state: 'detached', timeout: 60000 }); await p.waitForTimeout(900); await shot();
  await p.evaluate(() => { const e = window.engine; e.setView({ at: 'bay', bay: e.shop.sections.length - 1 }); }); await p.getByRole('button', { name: 'Ingredient list' }).click(); for (const x of [0, 13, 13, 18]) await p.locator('[aria-label^="Add one"]').nth(x).click(); await p.waitForTimeout(400); await shot(); await p.getByRole('button', { name: 'Close', exact: true }).click(); await p.waitForTimeout(1400); await shot();
  await p.getByRole('button', { name: 'Weigh', exact: true }).click(); await p.waitForTimeout(2600); await shot(); await p.locator('.cook .btn.grow').click(); await p.waitForTimeout(7500); await shot(); await c.close();
}
await b.close();
