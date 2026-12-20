// Takes the menu pictures from the real 3D shops: node tests/card.mjs yo-chi sogurt ... (dev server must be running)
import { chromium } from 'playwright-core'; import sharp from 'sharp';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal'] });
for (const id of process.argv.slice(2)) {
  const p = await (await b.newContext({ viewport: { width: 1200, height: 750 }, deviceScaleFactor: 2 })).newPage();
  await p.goto('http://localhost:5190/?stats'); await p.locator(`[data-shop="${id}"]`).click(); await p.locator('.shutter').waitFor({ state: 'detached', timeout: 60000 });
  await p.addStyleTag({ content: '.top,.stick,.say,.go,.bubble{display:none!important}' }); const files = await p.evaluate(() => { const e = window.engine, long = e.shop.scene.layout.checkout; /* a checkout at the door end would fill the frame: stand beside it */ if (e.shop.scene.files === 'hideout') { e.me.position.set(-1.0, 0, -5.4); e.yaw = Math.PI + 0.45; } /* its chiller opens into the shop: look back at it from the middle of the room */ else if (e.shop.scene.files === 'ocd') { e.me.position.set(0.55, 0, -3.4); e.yaw = -0.3; } else if (e.shop.scene.layout.court) { e.me.position.set(0.25, 0, -4.0); e.yaw = -0.04; } else if (e.shop.scene.files === 'sogurt') { e.me.position.set(0.1, 0, -2.2); e.yaw = -0.02; } else if (long) { e.me.position.set(2.45, 0, -1.0); e.yaw = 0.16; } else { e.me.position.set(0.15, 0, -1.6); e.yaw = 0.1; } e.pitch = 0.1; e.me.visible = false; e.me.children.forEach((c) => (c.visible = false)); Object.defineProperty(e.bowl, 'visible', { get: () => false, set() {} }); e.dirty = 5; return e.shop.scene.files; });
  await p.waitForTimeout(2500); await sharp(await p.screenshot()).resize(960, 600).webp({ quality: 80, effort: 6 }).toFile(new URL(`../public/assets/card-${files}.webp`, import.meta.url).pathname); console.log(files); await p.close();
}
await b.close();
