import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { levels, type Card } from '../data/levels';
import { shopById } from '../data/shops';
import type { Shop as ShopData } from '../data/types';
import { extrasFor, cleanDraft, fromHash, loadRecipes, storeRecipes, type Draft, type Recipe } from '../core/recipes';
import { useSettings } from '../core/settings';
import { priceRange, totals, weightRange } from '../core/price';
import { Label } from './Label';
import { Brand, Icons, Sheet, Shutter, Tape, Title } from './bits';
import { Face, Options, Wardrobe } from './Menus';
import { WordArt } from './WordArt';
import { dev } from '../dev/hooks';
import { Guard, reopened, reopening } from './Guard';
const importShop = () => import('./Shop');
const Shop = lazy(importShop);
/** Turn anything stored or shared into a shop and an order we know how to open. */
const order = (raw: unknown) => { try { const shop = shopById((raw as { shop?: unknown } | null)?.shop), draft = shop && cleanDraft(raw, shop); return shop && draft ? { shop, draft } : null; } catch { return null; } };

export function App() {
  const [open, setOpen] = useState<{ shop: ShopData; draft: Draft | null } | null>(() => { const raw = reopening(), shop = shopById((raw as { shop?: unknown } | null)?.shop); return shop ? { shop, draft: cleanDraft(raw, shop) } : null; });
  useEffect(reopened, []);
  const [recipes, setRecipes] = useState<Recipe[]>(loadRecipes), [menu, setMenu] = useState<'me' | 'settings' | null>(null);
  const [viewing, setViewing] = useState<Recipe | null>(null), { look } = useSettings();
  const [shared, setShared] = useState(() => order(fromHash(location.hash)));

  const save = useCallback((r: Recipe) => {
    const next = [r, ...loadRecipes().filter((x) => x.id !== r.id)]; const ok = storeRecipes(next); if (ok) setRecipes(next); return ok;
  }, []);
  const enter = (shop: ShopData, draft: Draft | null) => { setViewing(null); setShared(null); if (location.hash) history.replaceState(null, '', location.pathname); history.pushState({ shop: 1 }, ''); setOpen({ shop, draft }); };
  const leave = useCallback(() => { if (history.state?.shop) history.back(); else setOpen(null); }, []);
  useEffect(() => { const f = () => setOpen(null); addEventListener('popstate', f); return () => removeEventListener('popstate', f); }, []);
  // A recipe link pasted into this tab only changes the part after the #, which doesn't reload the page.
  useEffect(() => { const f = () => { const o = order(fromHash(location.hash)); if (!o) return; setOpen(null); setViewing(null); setMenu(null); setShared(o); scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);

  if (import.meta.env.DEV) dev.app = { open: enter, home: () => { setMenu(null); setViewing(null); if (open) leave(); }, menu: setMenu };
  if (open) return <Guard shop={open.shop} draft={open.draft} onLeave={leave}>{(tell) => <Suspense fallback={<div className="stage"><Shutter shop={open.shop} /></div>}><Shop shop={open.shop} start={open.draft} onLeave={leave} onSave={save} onLive={tell} /></Suspense>}</Guard>;
  const seen = viewing && order(viewing);
  return (
    <main className="mall">
      <header>
        <Title />
        <nav className="corner"><button className="sq" aria-label="Your character" title="Your character" onClick={() => setMenu('me')}><Face look={look} /></button><button className="sq" aria-label="Settings" title="Settings" onClick={() => setMenu('settings')}>{Icons.gear}</button></nav>
      </header>

      {shared && <section className="gift"><b>{shared.draft.name || 'A recipe for you'}</b><Tape shop={shared.shop} items={shared.draft.items} bare /><span className="num">{weightRange(totals(shared.shop, shared.draft.items))}</span><button className="btn" onClick={() => enter(shared.shop, shared.draft)}>Open it at {shared.shop.name}</button></section>}

      {levels.map((l) => <section key={l.id} className="floor" aria-labelledby={`floor-${l.id}`}>
        <h2 id={`floor-${l.id}`}><WordArt kind={l.id} text={l.name} /></h2>
        <div className="units">{l.cards.map((c) => { const shop = c.ready && shopById(c.id); return shop
          ? <button key={c.id} className="unit open" data-shop={c.id} aria-label={`${c.name}, ${c.sub}. ${c.price}`} onClick={() => enter(shop, null)} onPointerEnter={importShop} onFocus={importShop}>
              <Sign card={c} /><img className="view" src={c.picture} alt="" width="960" height="600" loading="lazy" /><span className="ticket num">{c.price}</span><img className="shine" src={c.picture} alt="" aria-hidden="true" loading="lazy" />
            </button>
          : <Closed key={c.id} card={c} />; })}</div>
      </section>)}

      {recipes.length > 0 && <section className="saved"><h2>Saved recipes</h2><ul>{recipes.map((r) => {
        const o = order(r); if (!o) return null; const t = totals(o.shop, o.draft.items, extrasFor(o.shop, o.draft));
        return <li key={r.id}><button onClick={() => setViewing(r)}><b>{r.name}<small>{o.shop.name}</small></b><Tape shop={o.shop} items={o.draft.items} bare /><span className="num">{weightRange(t)}</span><span className="num">{priceRange(t)}</span></button></li>;
      })}</ul></section>}

      {viewing && seen && <Sheet title={viewing.name} onClose={() => setViewing(null)}>
        <Label shop={seen.shop} draft={seen.draft} rating={viewing.rating} notes={viewing.notes} checklist />
        <div className="row"><button className="btn grow" onClick={() => enter(seen.shop, seen.draft)}>Open in the shop</button><button className="btn plain" onClick={() => { const next = loadRecipes().filter((r) => r.id !== viewing.id); if (confirm(`Delete "${viewing.name}"?`) && storeRecipes(next)) { setRecipes(next); setViewing(null); } }}>Delete</button></div>
      </Sheet>}
      {menu === 'me' && <Wardrobe onClose={() => setMenu(null)} />}
      {menu === 'settings' && <Options onClose={() => setMenu(null)} />}
    </main>
  );
}

/** A shop we haven't built yet: lights off, shutter down. It rattles if you try it. */
function Closed({ card }: { card: Card }) {
  const [n, setN] = useState(0);
  return <button className="unit shut" aria-label={`${card.name}, ${card.sub}. Closed`} onClick={() => setN(n + 1)}><Sign card={card} /><span className="slats"><span key={n} className={n ? 'rattle' : ''}><em>{card.sub}</em></span></span></button>;
}

/** The board over a shop: its real logo if we have it, plain letters if not. */
function Sign({ card }: { card: Card }) { return <span className={`sign${card.sign ? '' : ' plain'}`} style={{ background: card.sign }}>{card.sign ? <Brand id={card.id} name="" /> : card.name}</span>; }
