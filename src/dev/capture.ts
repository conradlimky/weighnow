import { engine } from './tools';

const file = (() => { const got = new Map<string, Promise<string>>(); return (url: string) => { let p = got.get(url); if (!p) got.set(url, (p = fetch(url).then((r) => r.blob()).then((b) => new Promise<string>((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result as string); f.onerror = no; f.readAsDataURL(b); })))); return p; }; })();
const X = 'http://www.w3.org/1999/xhtml', S = 'http://www.w3.org/2000/svg';

/** A picture of the game as it is on screen right now, without the debug tools. Browsers can't photograph themselves, so the page is copied into an SVG with everything it needs packed inside. */
export async function capture(): Promise<string> {
  await new Promise((r) => requestAnimationFrame(r)); const e = engine(); if (e && !e.dead) e.r.render(e.scene, e.cam); // a 3D canvas can only be read in the same breath it was drawn
  const root = document.getElementById('root')!, w = innerWidth, h = innerHeight, copy = root.cloneNode(true) as HTMLElement, from = [...root.querySelectorAll<HTMLElement>('*')], to = [...copy.querySelectorAll<HTMLElement>('*')], jobs: Promise<unknown>[] = [];
  const moving = new Set(document.getAnimations().filter((a) => !(a.effect as KeyframeEffect).pseudoElement).map((a) => (a.effect as KeyframeEffect).target));
  from.forEach((a, i) => {
    const b = to[i]; if (moving.has(a)) { const c = getComputedStyle(a); for (const k of ['transform', 'translate', 'rotate', 'scale', 'opacity', 'clip-path', 'filter', 'visibility', 'background-color', 'background-position', 'stroke-dashoffset']) b.style.setProperty(k, c.getPropertyValue(k)); }
    if (a.scrollTop || a.scrollLeft) for (const k of b.children) (k as HTMLElement).style.translate = `${-a.scrollLeft}px ${-a.scrollTop}px`;
    if (getComputedStyle(a).position === 'sticky') { let s = a.parentElement; while (s && !s.scrollTop) s = s.parentElement; b.style.position = 'relative'; b.style.top = `${s?.scrollTop ?? 0}px`; }
    if (a instanceof HTMLInputElement) { b.setAttribute('value', a.value); b.toggleAttribute('checked', a.checked); } if (a instanceof HTMLTextAreaElement) b.textContent = a.value;
    if (a instanceof HTMLDialogElement && a.open) { const r = a.getBoundingClientRect(), shade = document.createElement('div'); shade.style.cssText = `position:fixed;inset:0;z-index:98;background:${getComputedStyle(a, '::backdrop').backgroundColor}`; b.before(shade); b.style.cssText += `;position:fixed;inset:auto;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;max-height:none;margin:0;overflow:hidden;z-index:99`; }
    if (a instanceof HTMLImageElement) { b.removeAttribute('loading'); jobs.push(file(a.src).then((d) => b.setAttribute('src', d), () => {})); }
    if (a instanceof HTMLCanvasElement) { const m = document.createElement('img'), r = getComputedStyle(a); m.src = a.toDataURL(); m.className = a.className; m.style.cssText = `display:block;position:${r.position};inset:${r.inset};margin:${r.margin};width:${r.width};height:${r.height}`; b.replaceWith(m); }
  });
  await Promise.all(jobs); const svg = document.createElementNS(S, 'svg'), style = document.createElementNS(X, 'style'), hole = document.createElementNS(S, 'foreignObject'), body = document.createElementNS(X, 'body') as HTMLElement;
  svg.setAttribute('width', `${w}`); svg.setAttribute('height', `${h}`); svg.setAttribute('class', document.documentElement.className); svg.setAttribute('style', document.documentElement.style.cssText); hole.setAttribute('width', '100%'); hole.setAttribute('height', '100%');
  style.textContent = [...document.styleSheets].flatMap((s) => [...s.cssRules].map((r) => r.cssText)).join('\n') + '\n*,*::before,*::after{animation:none!important;transition:none!important}'; body.setAttribute('style', `margin-top:${-scrollY}px`); body.append(copy); hole.append(body); svg.append(style, hole);
  let text = new XMLSerializer().serializeToString(svg); const URLS = /url\((?:&quot;|["'])?((?:https?:\/\/|\/)[^)"'&]+)(?:&quot;|["'])?\)/g, all = new Map<string, string>(); await Promise.all([...new Set([...text.matchAll(URLS)].map((m) => m[1]))].map((u) => file(u).then((d) => all.set(u, d), () => {}))); text = text.replace(URLS, (was, u) => (all.has(u) ? `url(${all.get(u)})` : was));
  const img = new Image(); img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`; await img.decode(); const k = Math.min(2, devicePixelRatio), out = document.createElement('canvas'); out.width = w * k; out.height = h * k; const c = out.getContext('2d')!; c.drawImage(img, 0, 0, out.width, out.height); return out.toDataURL('image/png');
}
