// Copies what Blender knows about each shop (furniture, walls, logo spots, diners) into src/data/layouts.ts.
import { readFileSync, writeFileSync } from 'node:fs';
const B = new URL('./build/', import.meta.url).pathname, out = {}, read = (f) => JSON.parse(readFileSync(B + f));
for (const n of ['yangguofu', 'gongyuan', 'zhangliang', 'yochi', 'sogurt', 'yogeek', 'ahcai', 'ocd', 'piaoxiang']) {
  const l = read(n + '_layout.json'); // the strip of floor along the chiller always stays clear
  l.solid = l.solid.map(([a, b, c, d]) => [a, b, a < -3 && b > -3.6 && c < -7.6 && c > -8.4 ? -7.6 : c, d]); out[n] = l;
}
out.hideout = {
  // KINEX: the chiller's back closes the shop front and it opens into the shop; the door is on its left. The pay counter is at the right end of the bowl collection pass.
  solid: [[-4.6, -2.5, -7.5, -1.3], [-4.6, -3.8, -8.05, -1.3], [2.5, 4.6, -6.85, -4.35], [-4.6, 2.3, -10, -8.85], [2.2, 4.6, -10, -8.45], [-7, -4.35, -0.5, 0.1], [-1.6, 4.6, -1.5, 0.1], [4.04, 4.6, -2.25, -1.4]],
  walls: [[-7, -4.3, 0, 2.62, -0.1, 0.28], [4.45, 7, 0, 2.62, -0.1, 0.28], [-7, 7, 2.62, 4, -0.1, 0.36], [-1.6, 4.6, 0, 2.3, -1.5, 0.1]], // the last one is the chiller's body
  bays: [0, 1, 2, 3].map((b) => ({ x: 4.38 - 1.42 * (b + 0.5), z: -1.21, yaw: Math.PI })),
  brand: [{ art: 'bowl', at: [-2.72, 3.2, 0.235], w: 1.36, face: 'front', raised: 1 }, { art: 'word', at: [0.62, 3.37, 0.235], w: 4.9, face: 'front', raised: 1 }, { art: 'line', at: [0.62, 2.84, 0.268], w: 4.3, face: 'front', raised: 1 }, { art: 'bowl', at: [-4.372, 1.84, -4.75], w: 1.12, face: 'right', raised: 0 }],
  people: read('hideout_people.json'),
};
out.yogeek.checkout.tight = 66; // the glass front stands close behind the till
writeFileSync(new URL('../src/data/layouts.ts', import.meta.url), `import type { Layout } from './types';\n// Made by art/layouts.mjs.\nexport const layouts: Record<'hideout' | 'yangguofu' | 'gongyuan' | 'zhangliang' | 'yochi' | 'sogurt' | 'yogeek' | 'ahcai' | 'ocd' | 'piaoxiang', Layout> = ${JSON.stringify(out)};\n`);
