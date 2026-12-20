// What happens when the server goes away, or the site is rebuilt, while the menu is open: node tests/offline.mjs
import { chromium } from 'playwright-core'; import { spawn } from 'node:child_process'; import { cpSync, rmSync, mkdtempSync, readdirSync, renameSync, readFileSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const S = new URL('./shots/', import.meta.url).pathname, root = new URL('..', import.meta.url).pathname, dir = mkdtempSync(join(tmpdir(), 'weighnow-')), U = 'http://localhost:5197';
cpSync(root + 'dist', dir, { recursive: true });
const serve = async () => { const s = spawn('python3', ['-m', 'http.server', '5197', '--directory', dir], { stdio: 'ignore' }); for (let i = 0; i < 50; i++) { try { await fetch(U); return s; } catch { await new Promise((r) => setTimeout(r, 100)); } } throw Error('no server'); };
const stop = (s) => new Promise((r) => { s.on('exit', r); s.kill(); });
let s = await serve(); const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const look = async (p, n) => { await p.waitForTimeout(5000); await p.screenshot({ path: `${S}offline-${n}.png` }); console.log(n, '| ready:', await p.locator('.go').count() > 0, '| text:', JSON.stringify((await p.locator('body').innerText()).slice(0, 160))); };
const fresh = async () => { const c = await b.newContext({ viewport: { width: 1100, height: 700 } }), p = await c.newPage(); p.on('pageerror', (e) => console.log('  error:', e.message.slice(0, 140))); await p.goto(U); await p.waitForTimeout(1500); await p.reload(); await p.waitForTimeout(1000); return p; };
let fails = 0; const ok = (n, c) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n); }, ready = (p) => p.locator('.go').waitFor({ timeout: 25000 }).then(() => true, () => false);
const click = (p) => p.locator('[data-shop="yo-chi"]').click();
try {
  const p = await fresh(); await stop(s); await p.reload(); await click(p); await look(p, 'server-down');
  ok('says it cannot reach the server', /Can't reach/.test(await p.locator('body').innerText()));
  s = await serve(); ok('opens by itself when the server is back', await ready(p));
  const h = await fresh(); await h.evaluate(() => 0); await h.locator('[data-shop="yo-chi"]').hover(); await h.waitForTimeout(1500); await stop(s); await click(h); await look(h, 'half-loaded');
  ok('says so when only the models are missing', /Can't reach/.test(await h.locator('body').innerText())); await h.getByRole('button', { name: 'All shops' }).click(); ok('can go back to the menu', await h.locator('.mall').count() > 0); s = await serve();
  const q = await fresh(), old = readdirSync(dir + '/assets').find((f) => /^Shop-.*js$/.test(f)); renameSync(`${dir}/assets/${old}`, `${dir}/assets/Shop-ZZZZZZZZ.js`); await click(q); ok('broken files are explained', await q.getByText("didn't open").waitFor({ timeout: 20000 }).then(() => true, () => false)); await look(q, 'rebuilt');
  renameSync(`${dir}/assets/Shop-ZZZZZZZZ.js`, `${dir}/assets/${old}`); await q.getByRole('button', { name: 'Try again' }).click(); ok('works once the files are there', await ready(q));
  // A real update: every script gets a new name while the menu is open.
  const n = await fresh(), A = dir + '/assets/', js = readdirSync(A).filter((f) => /^(Shop|index|figure)-.*js$/.test(f)), next = (f) => f.replace(/-[\w-]{8}\.js$/, '-NEWBUILD.js');
  for (const f of [dir + '/index.html', ...readdirSync(A).filter((f) => f.endsWith('.js')).map((f) => A + f)]) { let x = readFileSync(f, 'utf8'); for (const o of js) x = x.replaceAll(o, next(o)); writeFileSync(f, x); }
  for (const f of js) renameSync(A + f, A + next(f));
  await click(n); ok('a tab left open through an update still opens the shop', await ready(n)); ok('it is running the new files', (await n.evaluate(() => [...document.scripts].map((s) => s.src).join())).includes('NEWBUILD'));
} finally { await b.close(); s.kill(); rmSync(dir, { recursive: true, force: true }); }
console.log('failures:', fails); process.exit(fails ? 1 : 0);
