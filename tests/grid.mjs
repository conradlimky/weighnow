// Joins pictures into a grid: node tests/grid.mjs out.jpg columns height a.png b.png ...
import sharp from 'sharp';
const [out, c, h, ...f] = process.argv.slice(2), H = +h, C = +c, im = await Promise.all(f.map((x) => sharp(x).resize({ height: H }).toBuffer({ resolveWithObject: true }))), W = Math.max(...im.map((i) => i.info.width)) + 6;
await sharp({ create: { width: W * C, height: (H + 6) * Math.ceil(im.length / C), channels: 3, background: '#888' } }).composite(im.map((i, k) => ({ input: i.data, left: (k % C) * W, top: Math.floor(k / C) * (H + 6) }))).jpeg({ quality: 86 }).toFile(out);
