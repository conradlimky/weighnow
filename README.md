# WeighNow

Build a pay-by-weight bowl in a 3D copy of a real shop, then see its weight and price range. The plan is in [PLAN.md](PLAN.md). Ten shops are open: A Hot Hideout, Yang Guo Fu, Gong Yuan, Zhang Liang, Piao Xiang and OCD for mala, and Yo-Chi, Sogurt, Ah Cai and Yogeek for dessert. The Economy Rice row has Hundred Grains, still shuttered.

## Run it

```bash
npm install
npm run dev
```

`npm run build` then `npm run preview` runs the finished version on port 5191. Use that one to judge speed on a phone.

`npm run dev` can only be opened on this computer. `npm run dev:phone` also opens it to your Wi-Fi, so everyone on that network can read the project's files while it runs: use it at home, not in a cafe.

## Fix things while playing

The development version (`npm run dev`, port 5190) has two tools that the finished game doesn't contain:

- **Wand button** (left edge): the debug panel. Jump anywhere, pause and slow down time, fill the bowl to a weight or price, walk through walls, fly the camera, show collision boxes, save and reload a moment, reset.
- **Backtick key**: takes a picture and opens a note. Sending it saves both in `notes/new/`, with the state of the game, for Claude to pick up. Fixed ones move to `notes/done/`.

It all lives in `src/dev/`. When the game gains a new mechanic, give it a tool there.

## Where things are

| What | Where |
|---|---|
| Ingredients, weights, prices, soups | `src/data/mala.ts`, `src/data/dessert.ts`, `src/data/hideout.ts` |
| Character, favourites and settings | `src/core/settings.ts`, `src/ui/Menus.tsx` |
| Animated Mala and Dessert titles | `src/ui/WordArt.tsx` |
| Receipt and printer | `src/ui/Label.tsx` |
| Blob people | `src/three/figure.ts` |
| Shop cards on the menu | `src/data/levels.ts` |
| Weight and price maths, saved recipes, share links | `src/core/` |
| 3D shop, movement, food piling, sound | `src/three/` |
| What cooking does to each ingredient, and how noodles loosen | `src/three/cooking.ts` |
| Counter: soups, fry or boil (A Hot Hideout only), spice scale | `src/ui/Counter.tsx` |
| Screens | `src/ui/`, `src/app.css` |
| Blender scripts for food and the shop | `art/*.py` |

Each shop lists its own sections, and tubs fill in the order the ingredients are listed. Tub positions appear in both `art/kit.py` and `src/three/slots.ts`, so change them together. Furniture, signs and seats come from the Blender scripts through `art/layouts.mjs`, which writes `src/data/layouts.ts`.

## Rebuild the 3D art

```bash
zsh art/bake-all.sh
node art/layouts.mjs
node art/lockups.mjs    # Yogeek and Ah Cai logos from the brands' pictures in art/brands/src
node art/brands.mjs
npm run art
```

`bake-all.sh` bakes the light for the mall and all eight shops, which takes over an hour. To redo one shop, see the command inside it. The rest are run the same way, as `Blender -b --factory-startup -P art/<name>.py`:

- `blobs.py`: the blob people and everything they can wear.
- `food.py` and the topping script (`-- --set toppings`): the food models. Then `node art/build.mjs food` or `toppings`. Run `icons.py` and `soups.py` after them on the saved `.blend` file.
- `lockups.mjs`: Yogeek's medallion beside its shopfront wordmark (redrawn as bars), and Ah Cai's own logo cut off its background. Sources in `art/brands/src/`.
- `brands.mjs`: cuts the logos in `art/brands/` out of their backgrounds, in a light version for signs and a dark one for receipts and shutters.
- `node art/build.mjs <shop>` packs one shop for the web.

## Test it

Tests that measure or steer the finished game need its test build, which is the same game with the 3D engine reachable: `npm run build:test`, then `npm run preview:test` (port 5192).

```bash
npm test
node tests/debug.mjs
node tests/look.mjs yo-chi phone
node tests/edge.mjs
node tests/perf.mjs 6 10
node tests/tour.mjs
```

`open.mjs` opens every shop, `offline.mjs` switches the server off and rebuilds under an open tab, and `recover.mjs` breaks things on purpose (parts `a`, `b` and `c` can run side by side). `contact.mjs` joins the pictures from `look.mjs` into one sheet, `food.mjs` takes close pictures of the trays, `weight.mjs` lists download, triangles and slowest frames for every shop, `tubs.mjs` lists what each tray costs. `walks.mjs` times the walk to each section and the scale in every shop (about 7 s means the player got stuck), `barrier.mjs` checks the invisible edge of Piao Xiang's food court, `treat.mjs` fills a cup at OCD's dessert bar, `carry.mjs` checks that cup comes along with you, and `eye.mjs` takes pictures of a shop from any spot. `look.mjs` plays a shop from door to receipt and saves pictures, and needs `npm run dev` running. The browser tests use A Hot Hideout unless you set another, for example `SHOP=zhang-liang`. `tour.mjs` photographs awkward camera spots in the shop, to catch clipping. The last three need `npm run preview` running. `perf.mjs` simulates a phone with a 6x slower processor on a 10 Mbps connection. It can't simulate a phone's graphics chip, so a real phone test is still needed.

Food piling and many ingredient weights are adapted from [Malamaxing](https://jennyhuynh.me/malamaxing/) by Jenny Huynh.
