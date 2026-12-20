// Draws the WeighNow title letters and the malatang pot icon. Run after art/build.mjs: node art/logo.mjs
import { createRequire } from 'module'; import { readFileSync, writeFileSync } from 'fs'; import sharp from 'sharp';
const opentype = createRequire(import.meta.url)('opentype.js');
const buf = readFileSync('node_modules/@fontsource/montserrat/files/montserrat-latin-700-normal.woff'), font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length));
// Cap height is 100 units. Letters are placed by their ink so both lines start flush left.
const cap = font.charToGlyph('H').getMetrics().yMax, size = (100 / cap) * font.unitsPerEm, GAP = 9.5, LINE = 136, letters = [];
const put = (c, x, y) => { const g = font.charToGlyph(c), m = g.getMetrics(), k = 100 / cap, p = g.getPath(x - m.xMin * k, y, size); letters.push({ c, d: p.toPathData(1).replace(/Z/g, '').replace(/(?!^)M/g, 'ZM') + 'Z' }); return x + (m.xMax - m.xMin) * k; };
let x = 4; for (const c of 'WEIGH') x = put(c, x, 104) + (c === 'W' ? 8 : c === 'I' ? 13 : GAP + 2); const top = x - GAP;
const n = put('N', 4, 104 + LINE), R = 88, HANDLE = 17, cx = n + 8 + HANDLE + R, cy = 104 + LINE - 42, end = put('W', cx + R + 10, 104 + LINE);
const w = Math.max(top, end) + 4, h = cy + R + 3; console.log({ top, end, w, h });
writeFileSync('src/ui/title.ts', `// Made by art/logo.mjs from Montserrat Bold (SIL Open Font License).\nexport const title = ${JSON.stringify({ w: +w.toFixed(1), h: +h.toFixed(1), pot: { x: +cx.toFixed(1), y: cy, r: R }, letters }, null, 1)};\n`);

// ---- icon: the same pot, standing still ----
const ORDER = 'bokchoy napa broccoli enoki woodear corn potato lotus kelp puff frozentofu beancurd cheesetofu fishtofu ricecake instant glass spinach spam sausage beef lamb porkbelly chicken quail fishball blood cuttle shrimpball crab prawn fishslice squid octopus clam mussel'.split(' ');
const food = (id, s, turn) => { const i = ORDER.indexOf(id); return sharp('art/build/icons.png').extract({ left: (i % 6) * 192, top: ((i / 6) | 0) * 192, width: 192, height: 192 }).resize(s).toBuffer().then((b) => sharp(b).rotate(turn, { background: '#0000' }).toBuffer()); };
const pot = async (foods, ring) => { const S = 1024, c = S / 2, r = 424, inner = r - ring;
  const base = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><g fill="none" stroke="#14110f" stroke-width="64"><rect x="36" y="${c - 120}" width="200" height="240" rx="70"/><rect x="${S - 236}" y="${c - 120}" width="200" height="240" rx="70"/></g><circle cx="${c}" cy="${c}" r="${r}" fill="#14110f"/><circle cx="${c}" cy="${c}" r="${inner}" fill="#e8401c"/><g fill="#f97a2c"><circle cx="400" cy="330" r="44"/><circle cx="690" cy="600" r="54"/><circle cx="470" cy="720" r="34"/><circle cx="610" cy="380" r="26"/></g></svg>`;
  const layer = []; for (const [id, dx, dy, s, t] of foods) { const b = await food(id, s, t), m = await sharp(b).metadata(), at = { left: Math.round(c + dx - m.width / 2), top: Math.round(c + dy - m.height / 2) }, shade = await sharp(b).ensureAlpha().linear([0, 0, 0, 0.5], [110, 18, 0, 0]).blur(9).toBuffer(); layer.push({ input: shade, left: at.left, top: at.top + 16 }, { input: b, ...at }); }
  const inside = await sharp({ create: { width: S, height: S, channels: 4, background: '#0000' } }).composite(layer).png().toBuffer(), hole = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><circle cx="${c}" cy="${c}" r="${inner}"/></svg>`);
  return sharp(Buffer.from(base)).composite([{ input: await sharp(inside).composite([{ input: hole, blend: 'dest-in' }]).png().toBuffer() }]).png().toBuffer(); };
const full = await pot([['broccoli', -150, -160, 270, 0], ['prawn', 130, -165, 280, 0], ['beef', 225, 45, 240, 20], ['corn', 80, 215, 240, -10], ['lotus', -165, 150, 260, 10], ['fishball', 10, 10, 170, 0], ['enoki', -245, -5, 200, -50]], 92);
const tiny = await pot([['broccoli', -125, -130, 400, 0], ['prawn', 150, -80, 390, 0], ['corn', -20, 175, 340, -10]], 96);
await sharp(full).resize(512).png({ palette: true, quality: 90 }).toFile('public/icon-512.png'); await sharp(full).resize(192).png({ palette: true, quality: 90 }).toFile('public/icon-192.png');
for (const s of [32, 48]) await sharp(tiny).resize(s).png().toFile(`public/icon-${s}.png`);
await sharp({ create: { width: 180, height: 180, channels: 4, background: '#8f1519' } }).composite([{ input: await sharp(full).resize(156).toBuffer() }]).png().toFile('public/apple-touch-icon.png');
