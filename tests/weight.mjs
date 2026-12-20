// How heavy each shop is on a phone: download, triangles and draw calls per view, and frame times with a 6x slower processor: node tests/weight.mjs [shops]
import { chromium } from 'playwright-core'; const ALL = ['hot-hideout', 'yang-guo-fu', 'gong-yuan', 'zhang-liang', 'piao-xiang', 'ocd', 'yo-chi', 'sogurt', 'ah-cai', 'yogeek'], ids = process.argv.slice(2).length ? process.argv.slice(2) : ALL;
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const id of ids) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' }), p = await c.newPage(), cdp = await c.newCDPSession(p); let bytes = 0; await cdp.send('Network.enable'); cdp.on('Network.loadingFinished', (e) => (bytes += e.encodedDataLength)); p.on('pageerror', (e) => console.log(id, e.message));
  await p.goto('http://localhost:5191/?stats'); await p.waitForLoadState('networkidle'); bytes = 0; await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 }); await p.locator(`[data-shop="${id}"]`).tap(); await p.locator('.go').waitFor({ timeout: 90000 }); const out = [id.padEnd(12), (bytes / 1048576).toFixed(2) + ' MB'];
  const stat = async (n, ms) => { await p.evaluate(() => window.engine.resetStats()); await p.waitForTimeout(ms); out.push(await p.evaluate((n) => { const s = window.engine.stats, t = [...s.times].sort((a, b) => a - b); return `${n} ${Math.round(s.tris / 1000)}k/${s.calls} p95 ${(t[Math.floor(t.length * 0.95)] ?? 0).toFixed(0)} worst ${s.worst.toFixed(0)}`; }, n)); };
  await p.evaluate(() => window.engine.setStick(0, -1)); await stat('walk', 1800); await p.evaluate(() => window.engine.setStick(0, 0)); const n = await p.evaluate(() => window.engine.shop.sections.length);
  for (const v of [0, n - 1]) { await p.evaluate((bay) => window.engine.setView({ at: 'bay', bay }), v); await stat('bay' + v, 1300); } await p.evaluate(() => window.engine.setView({ at: 'scale' })); await stat('scale', 1300); console.log(out.join(' | ')); await c.close();
}
await b.close();
