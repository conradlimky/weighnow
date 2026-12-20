// Cuts the shops' own logos (art/brands) out of their backgrounds and lays each one out as a shop sign.
// Run: node art/brands.mjs   (uses the Chrome on this computer to lay out the signs)
import sharp from 'sharp';
import { chromium } from 'playwright-core';
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
const A = new URL('./brands/', import.meta.url).pathname, O = new URL('../public/assets/', import.meta.url).pathname, B = new URL('./build/', import.meta.url).pathname; mkdirSync(O, { recursive: true });
const clamp = (x) => Math.max(0, Math.min(1, x)), rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** Cut a box out of a logo, blow it up smoothly, and let `fn(r,g,b)` decide colour and see-through-ness. */
async function cut(file, [l, t, w, h], fn, up = 2) {
  const { data, info } = await sharp(A + file).flatten({ background: '#fff' }).extract({ left: l, top: t, width: w, height: h }).resize(w * up, h * up, { kernel: 'lanczos3' }).raw().toBuffer({ resolveWithObject: true }), n = info.width * info.height, out = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) { const [r, g, b, a] = fn(data[i * 3], data[i * 3 + 1], data[i * 3 + 2], i % info.width, Math.floor(i / info.width)); out[i * 4] = r; out[i * 4 + 1] = g; out[i * 4 + 2] = b; out[i * 4 + 3] = Math.round(a * 255); }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer().then((b) => sharp(b).trim({ background: '#0000', threshold: 1 }).png().toBuffer());
}
/** One flat colour wherever the logo differs from its background. */
const ink = (colour, bg, lo = 0.25, hi = 0.75, full = 255) => { const c = rgb(colour), k = rgb(bg); return (r, g, b) => [...c, clamp((Math.hypot(r - k[0], g - k[1], b - k[2]) / full - lo) / (hi - lo))]; };
/** Remove the white round the outside only, keeping white parts of the logo, and add a white edge. */
async function outside(file, edge, up = 1) {
  const { data, info: { width: w, height: h } } = await sharp(A + file).flatten({ background: '#fff' }).extend({ top: 30, bottom: 30, left: 30, right: 30, background: '#fff' }).resize({ width: 960 * up }).raw().toBuffer({ resolveWithObject: true }), out = new Uint8Array(w * h), q = [0]; out[0] = 1;
  while (q.length) { const i = q.pop(), x = i % w; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < w * h && !out[j] && Math.min(data[j * 3], data[j * 3 + 1], data[j * 3 + 2]) > 200) { out[j] = 1; q.push(j); } }
  const mask = async (blur, gain, off) => (await sharp(Buffer.from(out.map((v) => (v ? 0 : 255))), { raw: { width: w, height: h, channels: 1 } }).blur(blur).linear(gain, off).toColourspace('b-w').raw().toBuffer());
  const inner = await mask(0.8, 1, 0), wide = edge ? await mask(edge, 14, -14 * 18) : inner, px = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) { const a = inner[i] / 255; for (let c = 0; c < 3; c++) px[i * 4 + c] = data[i * 3 + c] * a + 255 * (1 - a); px[i * 4 + 3] = Math.max(inner[i], wide[i]); }
  return sharp(await sharp(px, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer()).trim({ background: '#0000', threshold: 1 }).png().toBuffer();
}
const lift = (r, g, b) => { const m = Math.max(r, g, b), a = clamp((m - 75) / 90); return [...[r, g, b].map((v) => Math.min(255, v / Math.max(a, 0.35))), a]; };
const P = {
  hhWord: await cut('hideout-banner.webp', [105, 180, 890, 126], lift, 1), hhLine: await cut('hideout-banner.webp', [105, 342, 890, 66], lift, 1), hhBowl: await outside('hideout-bowl.png', 5),
  ygMark: await cut('yangguofu.png', [130, 52, 182, 182], (r, g, b, x, y) => { const d = Math.hypot(x - 181.5, y - 182); return [r, g, b, clamp(171 - d)]; }), ygLatin: await cut('yangguofu.png', [35, 245, 375, 52], ink('#111111', '#ffffff')), ygHan: await cut('yangguofu.png', [95, 300, 255, 85], ink('#111111', '#ffffff')),
  zlMark: await cut('zhangliang.png', [105, 65, 235, 232], ink('#f04e14', '#ffffff', 0.2, 0.8)), zlHan: await cut('zhangliang.png', [72, 300, 305, 60], ink('#16181a', '#ffffff')), zlLatin: await cut('zhangliang.png', [72, 360, 305, 26], ink('#16181a', '#ffffff')),
  gyBadge: null, gyHan: await cut('gongyuan.png', [250, 606, 480, 103], ink('#ffdfc0', '#ffffff', 0.12, 0.5)), gyLatin: await cut('gongyuan.png', [232, 712, 520, 54], ink('#ffffff', '#ffffff', 0.12, 0.5)),
  ocFace: await cut('ocd.png', [100, 45, 285, 290], ink('#fff6e6', '#e5521f', 0.2, 0.8, 250)), ocName: await cut('ocd.png', [26, 380, 156, 62], ink('#fff6e6', '#e5521f', 0.2, 0.8, 250)), ocLatin: await cut('ocd.png', [248, 384, 206, 30], ink('#fff6e6', '#e5521f', 0.2, 0.8, 250)), ocHan: await cut('ocd.png', [248, 414, 180, 24], ink('#fff6e6', '#e5521f', 0.15, 0.7, 250)),
  pxMark: await cut('piaoxiang.png', [143, 143, 114, 104], ((c) => (r) => [...c, clamp((r - 120) / 90)])(rgb('#ffffff')), 4),
  yoName: await cut('yochi.png', [0, 0, 1093, 312], ink('#000000', '#ffffff'), 1), yoLine: await cut('yochi.png', [235, 350, 675, 80], ink('#000000', '#ffffff'), 1), soName: await cut('sogurt.png', [40, 165, 365, 115], ink('#fff7e2', '#9b1c1f', 0.25, 0.75, 230)),
};
const own = async (f) => sharp(await sharp(A + f).png().toBuffer()).trim({ background: '#0000', threshold: 1 }).png().toBuffer();
P.ygkName = await own('yogeek.png'); P.ygkIcon = await own('yogeek-icon.png'); P.acName = await own('ahcai.png');
P.gyBadge = await (async () => { const c = await sharp(A + 'gongyuan.png').extract({ left: 230, top: 45, width: 520, height: 560 }).extend({ top: 4, bottom: 4, left: 4, right: 4, background: '#fff' }).toBuffer(); writeFileSync(A + '.badge.png', c); const r = await outside('.badge.png', 0); (await import('node:fs')).unlinkSync(A + '.badge.png'); return r; })();
const ONE = { '#ffffff': '#ffffff' }; void ONE;
/** The same logo piece in one flat ink, keeping its see-through shape. */
async function dyed(k, colour) { const { data, info } = await sharp(P[k]).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), c = rgb(colour); for (let i = 0; i < data.length; i += 4) { data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; } return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer(); }
P.ygLatinW = await dyed('ygLatin', '#ffffff'); P.ygHanW = await dyed('ygHan', '#ffffff'); P.zlHanW = await dyed('zlHan', '#ffffff'); P.zlLatinW = await dyed('zlLatin', '#ffffff'); P.yoNameW = await dyed('yoName', '#ffffff'); P.yoLineW = await dyed('yoLine', '#ffffff'); P.soDark = await dyed('soName', '#7a2415'); P.pxRed = await dyed('pxMark', '#c8132c');
P.ygRing = await (async () => { const m = await sharp(P.ygMark).metadata(), r = m.width, e = Math.round(r * 0.055), w = r + 2 * e; return sharp(Buffer.from(`<svg width="${w}" height="${w}"><circle cx="${w / 2}" cy="${w / 2}" r="${w / 2 - 1}" fill="#fff"/></svg>`)).composite([{ input: await sharp(P.ygMark).resize(r, r).png().toBuffer(), left: e, top: e }]).png().toBuffer(); })();
/** Light lettering turned dark, so a logo reads on white paper. Coloured parts keep their colour. */
async function onPaper(file) { const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); for (let i = 0; i < data.length; i += 4) { const a = Math.max(data[i], data[i + 1], data[i + 2]), b = Math.min(data[i], data[i + 1], data[i + 2]); if (b > 140) { const k = clamp((b - 140) / 40); for (let c = 0; c < 3; c++) data[i + c] = data[i + c] * (1 - k) + 23 * k; } void a; } return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }); }
const img = (k, h, more = '') => `<img src="data:image/png;base64,${P[k].toString('base64')}" style="height:${h}px;${more}">`, col = (...x) => `<div class="c">${x.join('')}</div>`;
const zh = `font:700 33px 'Heiti SC','PingFang SC',sans-serif;color:#fff;letter-spacing:.02em`, en = `font:600 17.5px 'Helvetica Neue',Arial,sans-serif;color:#fff;letter-spacing:-.01em`;
const signs = {
  'hot-hideout': `${img('hhBowl', 178)}${col(img('hhWord', 104), img('hhLine', 46, 'margin-top:10px'))}`,
  'yang-guo-fu': `${img('ygMark', 118)}${col(img('ygLatin', 36), img('ygHan', 60, 'margin-top:12px'))}`,
  'zhang-liang': `${img('zlMark', 128)}${col(img('zlHan', 0, 'height:auto;width:268px'), img('zlLatin', 0, 'height:auto;width:268px;margin-top:10px'))}`,
  'gong-yuan': `${img('gyBadge', 150, 'margin-right:-8px')}${col(img('gyHan', 70), img('gyLatin', 37, 'margin-top:10px'))}`,
  ocd: `${img('ocFace', 128)}${col(img('ocName', 56), img('ocLatin', 24, 'margin-top:12px'), img('ocHan', 19, 'margin-top:8px'))}`,
  'piao-xiang': `${img('pxMark', 118)}${col(`<p style="${zh}">飘香麻辣香锅</p>`, `<p style="${zh};margin-top:6px">麻辣烫</p>`, `<p style="${en};margin-top:9px">PIAO XIANG MALA HOT POT</p>`)}`,
  'yo-chi': col(img('yoName', 96), img('yoLine', 24, 'margin-top:14px')), sogurt: img('soName', 128),
  yogeek: img('ygkName', 112), 'ah-cai': img('acName', 132),
};
const b = await chromium.launch({ channel: 'chrome', headless: true }), p = await (await b.newContext({ deviceScaleFactor: 1.5, viewport: { width: 1400, height: 400 } })).newPage();
await p.setContent(`<style>*{margin:0;box-sizing:border-box}body{padding:40px;background:transparent}.s{display:inline-flex;align-items:center;gap:20px}.c{display:flex;flex-direction:column;align-items:center}img,p{display:block;line-height:1;white-space:nowrap}</style>${Object.entries(signs).map(([k, h]) => `<div style="margin-bottom:60px"><div class="s" id="${k}">${h}</div></div>`).join('')}`); await p.waitForTimeout(300);
const size = {};
for (const k of Object.keys(signs)) { const raw = await p.locator('#' + k).screenshot({ omitBackground: true, type: 'png', clip: undefined }); const m = await sharp(await sharp(raw).trim({ background: '#0000', threshold: 1 }).png().toBuffer()).webp({ quality: 90, alphaQuality: 92, effort: 6 }).toFile(`${O}sign-${k}.webp`); size[k] = [m.width, m.height]; console.log(`sign-${k}.webp`, m.width, m.height, (statSync(`${O}sign-${k}.webp`).size / 1024).toFixed(0) + ' KB'); }
await b.close();
// Receipt versions: dark where the sign is white. Hot Hideout's and Gong Yuan's pictures keep their own whites.
for (const k of Object.keys(signs)) {
  const f = `${O}sign-${k}.webp`, keep = { 'hot-hideout': 0.235, 'gong-yuan': 0.265, 'yang-guo-fu': 0.28 }[k] ?? 0, m = await sharp(f).metadata(), x = Math.round(m.width * keep); let im = ['yogeek', 'ah-cai'].includes(k) ? await sharp(f).png().toBuffer() : await (await onPaper(f)).png().toBuffer(); // already dark ink
  if (x) im = await sharp(im).composite([{ input: { create: { width: x, height: m.height, channels: 4, background: '#000' } }, left: 0, top: 0, blend: 'dest-out' }, { input: await sharp(f).extract({ left: 0, top: 0, width: x, height: m.height }).png().toBuffer(), left: 0, top: 0 }]).png().toBuffer();
  await sharp(im).webp({ quality: 88, alphaQuality: 92, effort: 6 }).toFile(`${O}paper-${k}.webp`);
}
// The pieces each 3D shop hangs on its walls, packed on one sheet per shop.
const SHEET = { yogeek: { name: ['ygkName', 900], dark: ['ygkIcon', 300] }, ahcai: { name: ['acName', 760], dark: ['acName', 420] }, hideout: { word: ['hhWord', 1000], line: ['hhLine', 1000], bowl: ['hhBowl', 488] }, yangguofu: { mark: ['ygRing', 440], latin: ['ygLatinW', 1000], han: ['ygHanW', 760] }, gongyuan: { badge: ['gyBadge', 460], han: ['gyHan', 1000], latin: ['gyLatin', 1000] }, zhangliang: { mark: ['zlMark', 440], han: ['zlHanW', 1000], latin: ['zlLatinW', 1000] }, yochi: { name: ['yoNameW', 720], dark: ['yoName', 720], line: ['yoLineW', 720] }, sogurt: { name: ['soName', 1000], dark: ['soDark', 480] }, ocd: { face: ['ocFace', 480], name: ['ocName', 620], latin: ['ocLatin', 820], han: ['ocHan', 620] }, piaoxiang: { mark: ['pxRed', 420] } }, rects = {};
for (const [shop, parts] of Object.entries(SHEET)) {
  const put = []; rects[shop] = {}; let x = 12, y = 12, row = 0;
  for (const [art, [k, w]] of Object.entries(parts).sort((a, b) => b[1][1] - a[1][1])) {
    const b = await sharp(P[k]).resize({ width: w }).png().toBuffer(), h = (await sharp(b).metadata()).height; if (x + w > 1524) { x = 12; y += row + 12; row = 0; }
    const tall = put.filter((q) => q.left + q.w > x && q.left < x + w).reduce((m, q) => Math.max(m, q.top + q.h + 12), 12); put.push({ input: b, left: x, top: Math.min(y, tall), w, h }); rects[shop][art] = [x, Math.min(y, tall), w, h]; x += w + 12; row = Math.max(row, h);
  }
  const H = Math.max(...put.map((q) => q.top + q.h)); const tallness = Math.ceil((H + 12) / 64) * 64; rects[shop].size = [1536, tallness];
  await sharp({ create: { width: 1536, height: tallness, channels: 4, background: '#0000' } }).composite(put.map(({ input, left, top }) => ({ input, left, top }))).webp({ quality: 90, alphaQuality: 95, effort: 6 }).toFile(`${O}${shop}-brand.webp`); console.log(shop + '-brand.webp', H);
}
writeFileSync(new URL('../src/data/signs.ts', import.meta.url), `// Made by art/brands.mjs: sign artwork sizes in pixels.\nexport const signSize: Record<string, [number, number]> = ${JSON.stringify(size)};\n/** Where each logo piece sits on a shop's sheet: x, y, width, height. The last one is the sheet itself. */\nexport const brandRects: Record<string, Record<string, number[]>> = ${JSON.stringify(rects)};\n`);
const bg = { 'hot-hideout': '#131214', 'yang-guo-fu': '#fff', 'zhang-liang': '#fff', 'gong-yuan': '#8e8a82', ocd: '#e5521f', 'piao-xiang': '#c8132c', 'yo-chi': '#fff', yogeek: '#fff', 'ah-cai': '#fff', sogurt: '#9b1c1f' };
const tiles = []; let y = 0; for (const k of Object.keys(signs)) { const h = 190, w = 900; tiles.push({ input: await sharp({ create: { width: w, height: h, channels: 4, background: bg[k] } }).composite([{ input: await sharp(`${O}sign-${k}.webp`).resize({ width: 860, height: 170, fit: 'inside' }).png().toBuffer() }]).png().toBuffer(), left: (tiles.length % 2) * 900, top: Math.floor(tiles.length / 2) * 190 }); } void y;
await sharp({ create: { width: 1800, height: 760, channels: 4, background: '#888' } }).composite(tiles).jpeg({ quality: 88 }).toFile(B + 'signs.jpg');
