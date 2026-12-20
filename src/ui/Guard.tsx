import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Shop } from '../data/types';
import type { Draft } from '../core/recipes';
import { Shutter } from './bits';

const KEY = 'weighnow.reopen', TRIED = 'weighnow.retried';
const session = { get: (k: string) => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k: string, v: string) => { try { sessionStorage.setItem(k, v); } catch { /* private window */ } }, drop: (k: string) => { try { sessionStorage.removeItem(k); } catch { /* private window */ } } };
/** The shop to walk back into after the page had to reload itself. */
export const reopening = (): unknown => { try { return JSON.parse(session.get(KEY) ?? 'null'); } catch { return null; } };
export const reopened = () => session.drop(KEY);
/** Is the site there at all? The service worker leaves this request alone, so it can't answer from saved files. A silent connection counts as no. */
export const reachable = async () => { const stop = new AbortController(), t = setTimeout(() => stop.abort(), 5000); try { return (await fetch('/?ping', { cache: 'no-store', signal: stop.signal })).ok; } catch { return false; } finally { clearTimeout(t); } };

/** What the shop last told us: the order so far, and whether it ever opened. */
export interface Live { draft: Draft | null; opened: boolean }
type Props = { shop: Shop; draft: Draft | null; onLeave: () => void; children: (tell: (now: Live) => void) => ReactNode };
/** A shop that can't open, or breaks, says so instead of leaving a blank page. */
export class Guard extends Component<Props, { broken: boolean }> {
  state = { broken: false };
  private live: Live = { draft: this.props.draft, opened: false };
  private tell = (now: Live) => { if (now.opened && !this.live.opened) session.drop(TRIED); this.live = now; };
  static getDerivedStateFromError() { return { broken: true }; }
  render() { return this.state.broken ? <Stuck shop={this.props.shop} live={this.live} onLeave={this.props.onLeave} /> : this.props.children(this.tell); }
}

/** Something optional: if it can't load, the rest of the page carries on without it. */
export class Optional extends Component<{ instead: ReactNode; children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() { return this.state.broken ? this.props.instead : this.props.children; }
}

function Stuck({ shop, live, onLeave }: { shop: Shop; live: Live; onLeave: () => void }) {
  // Only a shop that never opened reloads by itself, and only once. After that, or in the middle of an order, the player decides.
  const [why, setWhy] = useState<'looking' | 'away' | 'broken'>(live.opened ? 'broken' : 'looking'), here = useRef(true), asking = useRef(false);
  const reload = () => { session.set(KEY, JSON.stringify({ ...live.draft, items: live.draft?.items ?? {}, shop: shop.id })); session.set(TRIED, shop.id); location.reload(); };
  const look = async (asked: boolean) => {
    if (asking.current && !asked) return; asking.current = true; const up = await reachable(); asking.current = false;
    if (!here.current) return; // they went back to the menu while we were asking
    if (!up) setWhy('away'); else if (asked || session.get(TRIED) !== shop.id) reload(); else setWhy('broken');
  };
  useEffect(() => { here.current = true; if (!live.opened) void look(false); return () => { here.current = false; }; }, []);
  useEffect(() => { if (why !== 'away') return; const t = setInterval(() => void look(false), 3000); return () => clearInterval(t); }, [why]);
  return <div className="stage"><Shutter shop={shop} />{why !== 'looking' && <div className="stuck" role="alert">
    <b>{why === 'away' ? "Can't reach WeighNow" : live.opened ? 'Something went wrong' : `${shop.name} didn't open`}</b>
    <p>{why === 'away' ? 'The game server or your internet connection is off. The shop will open by itself once it is back.' : live.opened ? `Your ${shop.words.holds} is kept. Try again to carry on with it.` : 'Something went wrong while opening this shop.'}</p>
    <div className="row"><button className="btn" onClick={() => void look(true)}>Try again</button><button className="btn plain" onClick={() => { session.drop(TRIED); onLeave(); }}>All shops</button></div>
  </div>}</div>;
}
