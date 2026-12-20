// Joins screenshots into one picture: node tests/sheet.mjs out.jpg height a.png b.png ...
import sharp from 'sharp';
const [out, h, ...f] = process.argv.slice(2), H = +h, im = await Promise.all(f.map((x) => sharp(x).resize({ height: H }).toBuffer({ resolveWithObject: true })));
let x = 0; const comp = im.map((i) => { const c = { input: i.data, left: x, top: 0 }; x += i.info.width + 8; return c; });
await sharp({ create: { width: x - 8, height: H, channels: 3, background: '#888' } }).composite(comp).jpeg({ quality: 88 }).toFile(out);
