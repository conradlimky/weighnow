# WeighNow: game plan

*Research done 17 December 2026.*

A browser game for customers of Singapore's pay-by-weight shops. You pick a shop, walk around a 3D version of its most popular outlet, build your bowl, cup or bag, and see what it should weigh and cost. When you find a combination you love, you save it as a recipe to use in real life.

**The goal is finding your ideal combination.** Budgets, timers and stars are not part of the first version.

---

## 1. What you decided

| Topic | Decision |
|---|---|
| Structure | Three levels: **Mala**, **Dessert** and **Economy Rice** (added 18 Dec 2026). The Supermarket level was dropped on 18 Dec 2026 because Scoop Wholefoods is the only pay-by-weight grocery chain, and Peppercorn Mala was dropped the same day |
| Shop choice | Each shop is its own card inside its level |
| Must-have mala shops | A Hot Hideout, Yang Guo Fu, Gong Yuan, Zhang Liang |
| Must-have others | Yo-Chi, Sogurt |
| Setting | 3D mockup of the shop; for chains, the most popular outlet |
| Movement | Customers walk around and choose their items |
| Recipes | Customers can save their combinations |
| Looks | Must look better than Malamaxing |
| **Performance** | **Must load easily on mobile and desktop, with no lag or jitter on mobile** |
| Ingredient weights | Stored as a range. **Show only the average**, with no "approximate" and no tilde |
| Finished product | Show a **range** of weight and price |
| Code | Malamaxing code may be reused (open source, per the creator's Instagram post) |
| Brands | You have permission to use the names and logos |

---

## 2. Research: which shops

"Most popular outlet" means **the most Google reviews** among the outlets Google Maps listed on 17 December 2026. It is a stand-in for popularity, not footfall.

### Mala

| Shop | Outlet to model | Google reviews | Price per 100g | Rules to build in |
|---|---|---|---|---|
| **A Hot Hideout** | KINEX, Paya Lebar | 5,216 (4.8★) | S$3.25 | Soup is extra: collagen S$2, mala or tomato collagen S$2.50. Dry from S$1. Scrambled egg S$1.50 |
| **Yang Guo Fu** | Bugis+ | 3,364 (4.8★) | S$2.88–3.18 by outlet | Same rate for any broth |
| **Gong Yuan** | AMK Hub | 2,106 (4.7★) | S$3.28++ at Funan; AMK Hub not confirmed | 280g minimum in customer posts |
| **Zhang Liang** | Bugis Junction | 948 (4.5★) | S$3.08 | 300g minimum |

**Next mala cards.** Review counts are for the outlet Google listed. Prices and pricing style still need checking.

| Shop | Google reviews |
|---|---|
| One Pot 热辣滚烫 (Handy Road) | 776 |
| MALA Boss (Novena) | 580 |
| Chuan Taizi (Wallich Street) | 536 |
| MiJie (Toa Payoh) | 417 |
| MLT (Hillion Mall) | 408 |
| **Peppercorn Mala** 椒点 (Coronation Plaza) | 313 |
| TANG² (Parklane) | 250 |
| **Piao Xiang Mala** (Food Republic, 313@somerset), built 19 Dec 2026: a stall in an open food court. S$2.90 per 100g, from customer posts; not confirmed | 126 |
| **OCD Malahotpot** (321 Clementi), built 19 Dec 2026: S$2.88 per 100g, plus a S$1 dessert bar you can use | 84 |

The shops in bold are ones you asked for, so they come first.

**Peppercorn may need mixed pricing.** An older review of its Kandahar Street outlet lists vegetables from S$1.30, mushrooms S$2.20, meat S$3.80 and seafood S$4.50 per 100g, before taxes. Coronation Plaza's prices still need checking.

Ri Ri Hong is popular but charges per portion, so it needs a "price per portion" mode. Add it after the weight-based shops.

### Dessert

| Shop | Outlet to model | Google reviews | Price per 100g | Notes |
|---|---|---|---|---|
| **Yo-Chi** | Orchard Central | 4,789 (4.8★) | S$3.50, toppings included | Four outlets open: also Star Vista, Westgate, i12 Katong |
| **Sogurt** | One Holland Village | 28 (4.7★) | S$3.60, as reported by the press | Reopened 12 December 2026; only outlet |
| **Yogeek** (built 18 Dec 2026) | 65 Haji Lane | 399 (4.8★) | S$4.50 | Greek froyo, four rotating flavours; white plaster, reed ceiling, royal blue shutters |
| **Ah Cai** (built 18 Dec 2026) | *SCAPE #02-24 | not checked | S$3.68 | Organic açaí plus dairy-free soy and dark chocolate ice cream, 20+ toppings, 8 sauces. A kiosk with no seats: customers eat in the atrium's picnic chairs |

**Any more?** Yogeek and Ah Cai are the only others I could confirm as self-serve and priced by weight. Glacier was once listed at S$3.30 per 100g, but I couldn't confirm it is still open. llaollao, Yolé, Smöoy, Yoajung, Yogurt Planet and Honey Bear sell fixed sizes, so they don't fit.

### Economy Rice

Self-service cai png, weighed on a tray. Rice, porridge and drinks are free and are not weighed.

| Shop | Outlet to model | Price per 100g | Minimum | Notes |
|---|---|---|---|---|
| **Hundred Grains** 百米香 | Alexandra Retail Centre #02-20 (first outlet, Oct 2023, most reviewed) | S$3.98 (2023 reviews); S$3.18 in a Nov 2025 blog, outlet unnamed | 150 g | 40–60 dishes a day, Sichuan, Hunan and Cantonese. Also Asia Square Tower 2 (Mar 2024). VivoCity, Guoco Tower and Novena appear in one post only |
| Build-your-own bibimbap *(lead)* | Not named yet | S$3.88 | Not found | Mentioned in an April 2026 roundup; find the shop before planning it |

**Still needed:** photos of the Alexandra outlet (no article describes its colours, logo, trays or counters), a logo file, and today's price at Alexandra.

#### How it plays

| Step | What you do |
|---|---|
| 1. Tray | Take a tray with a plate on it. The scale only sees the plate side, so the plate is what you fill |
| 2. Buffet line | Walk along a steam table of steel trays in three sections: **Vegetables and tofu**, **Meat**, **Fish, egg and seafood**. A/D still moves between sections |
| 3. Scoop | Each tray has its own ladle or tongs. One tap is one scoop, with its sauce. Food slides on, and sauce runs under what is already there |
| 4. Free corner | Pick white rice, brown rice or porridge, and a drink. They are shown on the tray but stay off the scale |
| 5. Weigh and pay | Put the plate on the self-checkout scale. The receipt lists each dish by scoop, the free items at S$0.00, and the weight and price ranges |
| 6. Eat | Sit at a table; your blob eats with chopsticks |

New things this needs:

- **A plate instead of a bowl or cup.** Dishes keep separate heaps on the plate, so the heap code gets a "flat" mode where each dish spreads into its own patch and the plate can look full by area, not height. "The plate is full" replaces "The bowl is full".
- **Sauces that pool.** Curry, mapo and sweet-and-sour leave a puddle under their dish. One shader decal per dish, no fluid.
- **Free items.** A new ingredient flag `free: true`. They appear on the receipt and in saved recipes, but never in the weight.
- **Steam table.** Steel trays in a heated counter under a glass guard, with a label card on each and a small steam animation. Trays visibly empty as you scoop, like the mala tubs.
- **Food models.** About 30 dishes, built the same way as the mala food. Sauce colour is part of each model.

#### First menu (dishes named in reviews)

| Section | Dishes |
|---|---|
| Vegetables and tofu | Stir-fried Chinese broccoli with garlic, Stir-fried mushrooms, Mapo tofu, Braised tofu with pork, Baked pumpkin with salted egg yolk |
| Meat | Crispy pork in sweet and sour sauce, Sliced pork with garlic sauce, Mouth-watering chicken, Mala chicken wings, Pearl meatballs, Spicy ginger chicken feet, Sweet skin duck, Stir-fried tripe, Spicy and sour chicken gizzards |
| Fish, egg and more | Boneless fish with two peppers, Steamed egg with shrimp, Century egg, Pickled pepper frog |
| Free | White rice, Brown rice, Porridge, Calamansi, Blackcurrant; at dinner, Green bean soup and White fungus with gingko |

The menu rotates in the real shop, so a "Today's trays" pick of about 18 dishes from these can change on each visit. Reviews only name about 25 dishes; the rest would be common cai png dishes, marked as such.

#### Starting weights (our estimates, one scoop)

| Kind | Range | Average |
|---|---|---|
| Leafy vegetables | 35–55 g | 45 g |
| Tofu, pumpkin, egg dishes | 45–70 g | 58 g |
| Meat in sauce | 50–80 g | 65 g |
| Wings, feet, meatballs (per piece) | 25–45 g | 35 g |
| Fish fillet piece | 40–60 g | 50 g |

Check: Eatbook's six-dish plate cost S$21.15 at S$3.98, which is about 530 g, or 88 g a dish. That fits one generous scoop of each.

#### Build steps

| Stage | What you get | Time |
|---|---|---|
| R1 | Plate, flat heaps, free items, plate-full rule, tests | About 1 hour |
| R2 | 30 dish models and icons | 2 hours |
| R3 | Hundred Grains shop model from photos, steam table, baked lighting | 1–2 hours |
| R4 | Receipt with free lines, card picture, phone checks | 30 minutes |

### What the shops look like

| Shop | Seen in photos | Still needed |
|---|---|---|
| A Hot Hideout | Black and red, red-and-white sign, tall open chiller, black bowls, hanging greenery, booths (Aperia outlet) | Photos of KINEX |
| Yang Guo Fu | Orange bowls and ladles, long lit ingredient counter, sauce station (Marina Square outlet) | Photos of Bugis+ |
| Gong Yuan | Black bowls with a small gold logo; nothing of the interior | **Everything** |
| Zhang Liang | Orange hexagonal bowls, steel chiller with labelled trays, wooden stools, yellow accents (Chinatown outlet) | Photos of Bugis Junction |
| Yo-Chi | Pale wood shopfront, brown-and-white wavy tiles around the machines, lit flavour panels, white topping bowls, bright murals | Full floor layout |
| Sogurt | Pink cups, brown script logo, cream and deep red branding, lit flavour panels, terrazzo topping counter, striped shopfront | Full floor layout |

---

## 3. Design tools on your laptop

| Tool | Status | Use in this game |
|---|---|---|
| **Blender 5.3.1** | Installed. I tested it: I can run it by script, bake lighting and export web-ready 3D files | **Main tool:** food, shops, characters, lighting |
| **Affinity 3.3.3** | Installed | Cleaning up logos, signs and labels |
| **Figma** | App installed; its connector isn't signed in | Optional, for menu and screen design |
| **Canva** | App installed and connected | Share images and launch posts |
| **ComfyUI** | Installed with one older image model (DreamShaper 8) | Optional background textures; not for food |
| **Autodesk Fusion** | Installed | Not needed; it's for engineering parts |

**Best choice: Blender.** This is a 3D game, so its look depends on models, materials and lighting. Figma and Canva only make flat graphics. I found no existing 3D or design files of yours to reuse, but your `3d-perceptual-map` project already uses Three.js with React, so the same setup will feel familiar.

---

## 4. How it plays

```
Title → pick a level → pick a shop card → walk in → build → weigh → result → save recipe
```

1. **Pick a shop.** Each card shows its logo, price per 100g and a picture of the 3D shop. It is an image, not live 3D, so the menu opens fast.
2. **Walk in.** You control a customer in third person. Use WASD or click the floor on a laptop; use a thumb joystick or tap on a phone.
3. **Build.** Walk up to a station and the camera moves in close. "Skip the walk" jumps straight to it.
4. **Weigh.** Put it on the scale to see the result.
5. **Save it.** Name it, rate it and keep it.

| Level | Stations | How you add items |
|---|---|---|
| Mala | Bowl and tongs → chiller → scale → soup and spice level → table | One tap adds one piece |
| Dessert | Cup or cone → yoghurt machines → toppings → sauces → scale | Hold the lever to pour; tap for a spoonful |

Anything can be removed, because this is about experimenting. Malamaxing doesn't allow that.

### Helping people find their ideal combination
- **Compare** two saved recipes side by side by weight, price and ingredients.
- **Swap:** replace one ingredient and see how the weight and price change.
- **Fit my budget:** set a limit and see which ingredients to cut.
- **Surprise me:** a random mix that respects your likes and "never include" list.

### Saved recipes
Each recipe stores the shop, ingredients and quantities, soup or base, spice level, weight range, price range, rating, notes and date.

- Saved on the device, with no account needed.
- **Share** by link or image. The link holds the recipe itself, so no server is needed.
- **Shop view:** a simple checklist to follow at the real counter.
- If a shop's price changes, the recipe shows both the old and new price.
- Export and import a backup file, since clearing browser data would delete recipes.

---

## 5. Weights and prices

### Display rules

| Where | What to show | Example |
|---|---|---|
| Ingredient label | Average only | `Corn · 55 g · S$1.75` |
| While building | Running average | `260 g · S$8.27` |
| Finished product | **Range** | `210–310 g · S$6.68–9.86` |

Never show "approx.", "about", "est." or "~" on an ingredient. The example is two corn and one glass noodles at S$3.18 per 100g.

### Calculation

```
lowest weight  = sum of every piece's minimum
highest weight = sum of every piece's maximum
price          = max(weight, shop minimum) ÷ 100 × price per 100g + fixed extras
```

- **Minimum order:** at Zhang Liang, that same bowl is billed as 300–310g, so S$9.24–9.55. Say why: "300 g minimum applies".
- **Taxes:** "++" prices need service charge and GST added. Store this per shop.
- Round only at the end, to the nearest gram and cent.

### Starting weights
Malamaxing already has ranges for 30 mala ingredients, which we can reuse:

| Ingredient | Range | Shown as |
|---|---|---|
| Bok choy leaf | 10–18 g | 14 g |
| Enoki bunch | 40–65 g | 53 g |
| Corn | 45–65 g | 55 g |
| Potato slice | 12–16 g | 14 g |
| Glass noodles | 120–180 g | 150 g |
| Instant noodles | 75–85 g | 80 g |
| Luncheon meat slice | 15–25 g | 20 g |
| Quail egg | 9–11 g | 10 g |
| Beef roll | 10–20 g | 15 g |
| Prawn | 18–22 g | 20 g |

Its other 20: napa cabbage, broccoli, wood ear, lotus root, tofu puff, frozen tofu, kelp, rice cake, fish tofu, crab stick, lamb, sausage, pork blood, fish ball, cuttlefish ball, shrimp ball, octopus, clam, mussel and squid.

**To add for Singapore:** fried beancurd skin, cheese tofu, sweet potato noodles, spinach noodles, youtiao, pork belly, sliced fish, chicken and black fungus. These need new estimates.

**Dessert portions** are my own starting guesses, to be checked with a kitchen scale:

| Portion | Range | Shown as |
|---|---|---|
| Yoghurt, one second of pouring | 15–25 g | 20 g |
| Mochi, one spoon | 12–20 g | 16 g |
| Fresh fruit, one spoon | 18–30 g | 24 g |
| Brownie or cookie dough, one piece | 8–14 g | 11 g |
| Crumble or nuts, one spoon | 8–14 g | 11 g |
| Popping pearls, one spoon | 15–25 g | 20 g |
| Sauce, one drizzle | 8–16 g | 12 g |

**Yo-Chi flavours:** Signature Tart, Mango, Coconut, Acai, Cookies and Cream, Salted Butterscotch, Strawberry Cream, Matcha, Classic Vanilla, Chocolate. They rotate.

**Sogurt flavours:** Original Tart, Black Sesame, Pink Guava Sorbet, Green Apple Tart, Chocolate, Matcha. Up to 10 at a time, with over 30 toppings.

---

## 6. Looking better than Malamaxing

| Malamaxing today | Our version |
|---|---|
| Food made from plain spheres, boxes and cylinders | Food modelled in Blender, with three or more variations of each so piles look natural |
| Flat single colours | Real surface detail: wet greens, marbled beef, crispy beancurd skin |
| One generic shop | A recognisable version of each real outlet |
| Simple live lighting | Lighting baked in Blender, with warm chiller glow and soft shadows |
| Bowl with visible flat edges | Smooth bowls in each shop's real shape and colour |
| Fixed camera, no walking | Walkable shop with smooth close-ups |
| Flat red circle for soup | Glossy broth with oil, floating food and steam |

**Art style:** a polished, slightly stylised miniature. Food looks real enough to crave; people and rooms are simpler. This ages better and runs faster than trying to look like a photo.

**Pass test:** put screenshots of both games side by side at the bar, the bowl and the scale. Ours must clearly win all three before I build more shops.

---

## 7. How it's built

- **Tech:** TypeScript, React, Three.js and Vite. The 3D part uses Three.js directly, without React Three Fiber, so nothing else runs while a frame is drawn. It's a static website, so it needs no server.
- **Assets:** Blender scripts produce compressed 3D files, so every shop can be rebuilt or adjusted.
- **Adding a shop:** one data file plus one 3D scene. Game code doesn't change.

**Reuse from Malamaxing**

| Part | Plan |
|---|---|
| Ingredient weights and real-life sizes | Reuse |
| Food piling logic | Reuse and extend to cups and jars |
| Tongs, camera and scale animations | Adapt |
| Sound effects and music system | Reuse the system; write new tunes |
| 3D food models and shop | Replace |
| Levels, timers, stars, queue | Leave out for now |
| Analytics code | Remove; it reports to the creator's own account |

Credit the creator in the game.

**Shop data example**

```json
{
  "id": "zhang-liang",
  "level": "mala",
  "outlet": "Bugis Junction",
  "pricing": { "type": "flat", "per100g": 3.08, "minGrams": 300 },
  "priceChecked": "2025-03-01",
  "priceSource": "https://faithfullyours18.blogspot.com/2025/03/zhang-liang-mala-tang-review.html",
  "ingredients": [{ "id": "corn", "minG": 45, "maxG": 65 }]
}
```

### Fast loading and smooth play

This is a requirement, not polish. **If a visual effect makes a phone stutter, the effect goes.**

| Target | Phone | Laptop |
|---|---|---|
| Menu usable (10 Mbps connection) | Within 2 seconds | Within 2 seconds |
| Shop playable after tapping its card | Within 5 seconds | Within 5 seconds |
| Download for the menu | Under 1 MB | Under 1 MB |
| Download per shop | Under 4 MB | Under 8 MB |
| Smoothness | 60 frames per second; steady 30 on older phones | 60 frames per second |
| Stutters while walking, pouring or adding food | No pause over 50 ms | No pause over 50 ms |

**To load quickly**
- The menu has no 3D. The 3D engine and shop load only when needed.
- Only the chosen shop downloads. Food and characters shared between shops download once.
- Phones get smaller textures and simpler models.
- The room and counter appear first; small decorations follow.
- Visited shops are kept on the device, so they open faster next time.

**To stay smooth**
- Lighting and shadows are baked in Blender, so the phone doesn't calculate them live. This also looks better.
- Repeated food is drawn in batches, and full bowls merge into fewer objects.
- Everything a shop needs is prepared behind the loading screen, so the first tap doesn't freeze.
- Movement is based on time, not frames, so a slow frame doesn't cause a jump.
- Screen sharpness drops slightly if the phone starts to struggle, and steam and reflections switch off first.
- Nothing is drawn when the screen isn't changing, which saves battery and heat.
- If 3D can't run, the player gets the ingredient list with the same weights, prices and recipes.

**How it's tested:** on a real iPhone and a real mid-range Android, in Safari and Chrome, with a full bowl and after 10 minutes of play, because phones slow down when hot. Simulators don't show real phone speed. Every stage must pass before the next one starts.

**Accessibility:** full keyboard control, a plain list view of every ingredient, reduced motion, and no information shown by colour alone.

---

## 8. Build order

Times are my own rough working time, not including waiting for photos or feedback.

| Stage | What you get | Done when | Time |
|---|---|---|---|
| **1. First shop** (done) | A Hot Hideout, playable from card to saved recipe | It passes the side-by-side look test **and every phone target**, and you enjoy it | 3–4 hours |
| **2. First dessert** (built 18 Dec 2026, waiting for your phone test) | Yo-Chi with pouring and toppings | Pouring is smooth on a phone | About 1 hour |
| **3. Rest of the must-haves** (built 18 Dec 2026, waiting for your phone test) | Yang Guo Fu, Gong Yuan, Zhang Liang, Sogurt | All eight shops work | 2–3 hours |
| **4. Finding your ideal mix** | Compare, swap, budget fit, sharing | A shared link opens the same recipe on another device | About 1 hour |
| **5. Polish and launch** | Sound, more phone models, final checks | All shops still meet the speed targets | 1–2 hours |
| **4. Economy Rice** | Hundred Grains, see the Economy Rice section | Weights and the free items match a hand-worked receipt | About 5 hours |
| **Later** | Other mala shops, per-portion pricing, challenge mode | | |

**Phone targets apply at every stage**, not just at the end. Stages 1 and 2 each prove a different way of adding food. After that, new shops are mostly art and data.

**Tests that must pass:** download size limits, range and price sums, minimum orders, saving and reloading recipes, and a check that no ingredient label contains "approx", "about", "est." or "~".

---

## 9. What I need from you

1. **Photos of four outlets:** Gong Yuan AMK Hub (most important), A Hot Hideout KINEX, Yang Guo Fu Bugis+ and Zhang Liang Bugis Junction. About 10 each: entrance, ingredient counter, scale, seating, ceiling, and the price sign.
2. **Logo files** from the brands, ideally SVG.
3. **A screenshot of the Instagram post** about reusing the code. I found no licence in the website's own code, so keep proof with the project.
4. **Brand permission in writing**, kept with the project in case anyone asks at launch.
5. **Phone testing.** A few minutes on your own phone at each stage, plus a mid-range Android if you can borrow one.

Without the photos, I can model the general look of each chain from other outlets, but not the exact one.

## 10. Risks

| Risk | Plan |
|---|---|
| Prices change or differ by outlet | Store the date and source for each price; recheck before launch |
| Real bowls fall outside the range | Weigh real ingredients, starting with the heaviest, and adjust |
| Froyo flavours rotate | Keep flavours in the data file and mark seasonal ones |
| 3D shops lag on phones | Phone targets must pass at every stage; cut effects before smoothness |
| Walking gets tedious | "Skip the walk" is always available |

---

## Sources

**Popularity and open or closed status:** Google Maps listings, 17 December 2026.

**Mala:** [Eatbook: A Hot Hideout](https://eatbook.sg/a-hot-hideout/) · [HungryGoWhere: Yang Guo Fu](https://hungrygowhere.com/food-news/yang-guo-fu-mala-tang-marina-square/) · [Daniel Food Diary: Yang Guo Fu](https://danielfooddiary.com/2020/11/25/yangguofu/) · [Eatbook: City Hall guide, Gong Yuan Funan price](https://eatbook.sg/city-hall-food/) · [Lemon8: Gong Yuan minimum](https://www.lemon8-app.com/@luckycloverna/7152183954462736898?region=sg) · [Faithfullyours: Zhang Liang](https://faithfullyours18.blogspot.com/2025/03/zhang-liang-mala-tang-review.html) · [MoneyBees price guide](https://themoneybees.co/blog/best-mala-in-singapore) · [Eatbook: mala guide, Ri Ri Hong](https://eatbook.sg/ma-la-xiang-guo/) · [Eatbook: Peppercorn](https://eatbook.sg/peppercorn30/)

**Economy rice:** [Eatbook: Hundred Grains Alexandra](https://eatbook.sg/hundred-grains-alexandra/) · [Eatbook: Hundred Grains Asia Square](https://eatbook.sg/hundred-grains-asia-square/) · [Mothership](https://mothership.sg/2023/10/hundred-grains/) · [Goody Feed](https://goodyfeed.com/cai-png-restaurant/) · [mitsueki.sg](https://mitsueki.sg/2025/12/07/officediaries-trying-expensive-cai-png-at-100-grains-x-bites-5-nov-2025/)

**Dessert:** [Eatbook: Yogeek](https://eatbook.sg/yogeek-bugis/) · [HungryGoWhere: Yogeek](https://hungrygowhere.com/food-news/yogeek-haji-lane/) · [Eatbook: Ah Cai](https://eatbook.sg/ah-cai-scape/) · [Shout: *SCAPE](https://www.shout.sg/10-new-fb-tenants-at-the-revamped-scape-diy-slushy-bar-matcha-cafes-japanese-crepes-more/) · [HungryGoWhere: Yo-Chi](https://hungrygowhere.com/food-news/yochi-singapore-opening-2025/) · [HungryGoWhere: froyo guide](https://hungrygowhere.com/what-to-eat/froyo-singapore/) · [MissLobang: Sogurt](https://www.misslobang.com/article/sogurt-one-holland-village-opening-dec-2026) · [MustShareNews: Sogurt](https://mustsharenews.com/sogurt-one-holland-village/) · [Sogurt](https://sogurt.com.sg/) · [Eatbook: Yogeek](https://eatbook.sg/yogeek-bugis/) · [Eatbook: froyo guide](https://eatbook.sg/best-froyo-singapore/amp/) · [Seth Lui: froyo guide](https://sethlui.com/best-soft-serve-yoghurt-shops-guide-singapore/)

**Original game:** [Malamaxing](https://jennyhuynh.me/malamaxing/)
