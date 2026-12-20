// Builds Yogeek's and Ah Cai's logos from the brands' own pictures in art/brands/src.
// Yogeek: the Greek medallion from its link page, beside the YOGEEK wordmark redrawn from the Haji Lane shopfront.
// Ah Cai: its own logo, keyed off the blush background.
// Run: node art/lockups.mjs, then node art/brands.mjs
import sharp from 'sharp';
import { chromium } from 'playwright-core';
const A = new URL('./brands/', import.meta.url).pathname, SRC = A + 'src/', NAVY = '#000b7e';

// Medallion: a 292 px circle centred at (600, 225) on a dark page; scaled up 2x so it holds up on signs.
const R = 146, med = await sharp(SRC + 'yogeek-medallion.png').extract({ left: 600 - R, top: 225 - R, width: 2 * R, height: 2 * R }).resize(4 * R, 4 * R, { kernel: 'lanczos3' })
  .composite([{ input: Buffer.from(`<svg width="${4 * R}" height="${4 * R}"><circle cx="${2 * R}" cy="${2 * R}" r="${2 * R - 2}" fill="#fff"/></svg>`), blend: 'dest-in' }]).png().toBuffer();
await sharp(med).toFile(A + 'yogeek-icon.png');

// Wordmark: flat bars with mitred corners, cap height 200, each letter clipped to the cap line and baseline.
const W = 24, GAP = 34, letters = [
  [132, 'M-2,-15 L66,104 L134,-15 M66,104 V215'],
  [170, 'M85,17.8 L153.7,100 L85,182.2 L16.3,100 Z'],
  [125, 'M125,-14 L16,100 L108,196 L108,92'],
  [115, 'M117,-14 L12,100 L117,214 M12,100 H112'],
  [115, 'M117,-14 L12,100 L117,214 M12,100 H112'],
  [120, 'M12,-10 V210 M120,-14 L26,100 L120,214'],
];
let x = 0; const marks = letters.map(([w, d]) => { const g = `<g transform="translate(${x} 0)"><path d="${d}" fill="none" stroke="${NAVY}" stroke-width="${W}" stroke-linejoin="miter" stroke-miterlimit="8" clip-path="url(#cap)"/></g>`; x += w + GAP; return g; }).join('');
const wordW = x - GAP, D = 330, gap = 70, svg = `<svg id="l" xmlns="http://www.w3.org/2000/svg" width="${D + gap + wordW + 8}" height="${D}" viewBox="-4 0 ${D + gap + wordW + 8} ${D}">
  <defs><clipPath id="cap" clipPathUnits="userSpaceOnUse"><rect x="-40" y="0" width="300" height="200"/></clipPath></defs>
  <image href="data:image/png;base64,${med.toString('base64')}" x="0" y="0" width="${D}" height="${D}"/>
  <g transform="translate(${D + gap} 22)">${marks}
  <text x="${wordW / 2}" y="${200 + 86}" text-anchor="middle" textLength="${wordW * 0.95}" lengthAdjust="spacing" font-family="Avenir Next" font-weight="700" font-size="80" fill="${NAVY}">GREEK FROZEN YOGURT</text></g></svg>`;
const b = await chromium.launch({ channel: 'chrome', headless: true }), p = await (await b.newContext({ deviceScaleFactor: 1 })).newPage();
await p.setContent(`<body style="margin:0;background:transparent">${svg}</body>`); await p.locator('#l').screenshot({ path: A + 'yogeek.png', omitBackground: true });
await b.close();

// Ah Cai: alpha from distance to the blush background, then un-mix the background out of the soft edges.
const { data, info } = await sharp(SRC + 'ahcai-logo.png').ensureAlpha().raw().toBuffer({ resolveWithObject: true }), BG = [253, 242, 236];
for (let i = 0; i < data.length; i += 4) {
  const d = Math.max(...BG.map((v, k) => Math.abs(data[i + k] - v))), a = Math.min(1, Math.max(0, (d - 6) / 34));
  for (let k = 0; k < 3; k++) data[i + k] = a > 0 ? Math.max(0, Math.min(255, Math.round((data[i + k] - BG[k] * (1 - a)) / a))) : 0;
  data[i + 3] = Math.round(a * 255);
}
await sharp(data, { raw: info }).trim({ background: '#0000', threshold: 1 }).png().toFile(A + 'ahcai.png');
console.log('yogeek.png, yogeek-icon.png, ahcai.png');
