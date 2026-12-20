// Times the walk to every section, the scale and the dessert bar in each shop: node tests/walks.mjs [shop ...]. Anything near 7 s means the player got stuck.
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p0 = await b.newPage(); await p0.goto('http://localhost:5190/?stats'); const all = await p0.locator('[data-shop]').evaluateAll((l) => l.map((e) => e.dataset.shop)); await p0.close();
const ids = process.argv.length > 2 ? process.argv.slice(2) : [...new Set(all)]; let bad = 0;
const one = async (id) => {
  const p = await b.newPage({ viewport: { width: 640, height: 420 } }); p.on('pageerror', (e) => { bad++; console.log(id, e.message); });
  await p.goto('http://localhost:5190/?stats'); await p.locator(`[data-shop="${id}"]`).click(); await p.locator('.shutter').waitFor({ state: 'detached', timeout: 60000 });
  const r = await p.evaluate(async () => {
    const e = window.engine, last = e.shop.sections.length - 1, treat = !!e.shop.treat, stops = [{ at: 'bay', bay: 0 }, { at: 'scale' }, { at: 'bay', bay: last }, { at: 'scale' }, { at: 'bay', bay: last >> 1 }, { at: 'scale' }, ...(treat ? [{ at: 'treat' }, { at: 'bay', bay: 0 }, { at: 'treat' }, { at: 'scale' }] : [])], out = [];
    for (const v of stops) { const t = performance.now(); e.walkTo(v); await new Promise((ok) => { const f = () => (!e.goal || performance.now() - t > 9000 ? ok() : requestAnimationFrame(f)); requestAnimationFrame(f); }); out.push([v.at + (v.bay ?? ''), +((performance.now() - t) / 1000).toFixed(1), e.view.at === v.at]); await new Promise((ok) => setTimeout(ok, 150)); } return out;
  });
  const slow = r.filter((x) => x[1] > 6.5 || !x[2]); bad += slow.length; console.log(id.padEnd(13), r.map((x) => x[0] + ' ' + x[1]).join('  '), slow.length ? 'STUCK ' + JSON.stringify(slow) : 'ok'); await p.close();
};
for (let i = 0; i < ids.length; i += 3) await Promise.all(ids.slice(i, i + 3).map(one));
await b.close(); console.log(bad ? bad + ' problems' : 'all clear'); process.exit(bad ? 1 : 0);
