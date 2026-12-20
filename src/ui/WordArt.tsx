import { useEffect, useRef, type CSSProperties } from 'react';
import { calm } from '../core/settings';

export function WordArt({ kind, text }: { kind: 'mala' | 'dessert' | 'rice'; text: string }) { return kind === 'mala' ? <Mala text={text} /> : kind === 'rice' ? <Rice text={text} /> : <Dessert text={text} />; }

const W = 300, H = 118, SIZE = 66, BASE = 106;
/** The letters are the fuel: heat climbs off their own edges, cools and breaks up. Drawn small, so it costs very little. */
function Mala({ text }: { text: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, x = c.getContext('2d', { willReadFrequently: true })!; let raf = 0, was = 0, on = true, dead = false; const heat = new Float32Array(W * H), fuel = new Float32Array(W * H), img = new ImageData(W, H), px = new Uint32Array(img.data.buffer), back = document.createElement('canvas'); back.width = W; back.height = H; const b = back.getContext('2d')!; let n = 91; const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
    const step = (k: number) => {
      for (let i = 0; i < W * H; i++) if (fuel[i]) heat[i] = Math.max(heat[i], fuel[i] * (0.72 + rnd() * 0.34) * k);
      for (let y = 0; y < H - 1; y++) for (let i = 1; i < W - 2; i++) { const w = y * W + i, d = w + W, r = rnd(), from = d + (r < 0.24 ? -1 : r > 0.7 ? 1 : 0); heat[w] = Math.max(0, (heat[from] * 0.62 + heat[d] * 0.24 + heat[Math.min(W * H - 1, d + W)] * 0.14) - rnd() * 0.062); }
      for (let i = 0; i < W * H; i++) { const h = heat[i]; px[i] = h < 0.1 ? 0 : h < 0.26 ? 0xd0121fc4 : h < 0.44 ? 0xf0184ef0 : h < 0.64 ? 0xff1f8dff : h < 0.84 ? 0xff3cc6ff : 0xffa8f0ff; } b.putImageData(img, 0, 0);
    };
    const paint = () => { const K = c.width / W; x.clearRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = true; x.drawImage(back, 0, 0, c.width, c.height); x.save(); x.scale(K, K); x.font = `400 ${SIZE}px "Dela Gothic One"`; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.lineWidth = 7; x.strokeStyle = '#2a0503'; x.strokeText(text, 8, BASE); const g = x.createLinearGradient(0, BASE - SIZE * 0.78, 0, BASE); g.addColorStop(0, '#fff3a0'); g.addColorStop(0.34, '#ffc126'); g.addColorStop(0.36, '#ff7a14'); g.addColorStop(0.72, '#f2330c'); g.addColorStop(0.74, '#c5140a'); g.addColorStop(1, '#9c0b08'); x.fillStyle = g; x.fillText(text, 8, BASE); x.restore(); };
    const draw = (t: number) => { if (dead) return; raf = requestAnimationFrame(draw); if (!on || document.hidden || t - was < 40) return; was = t; step(1); paint(); if (calm()) cancelAnimationFrame(raf); };
    const eye = new IntersectionObserver(([e]) => { on = e.isIntersecting; }); eye.observe(c);
    document.fonts.load(`400 ${SIZE}px "Dela Gothic One"`, text).then(() => { if (dead) return; c.width = W * 2; c.height = H * 2; b.font = `400 ${SIZE}px "Dela Gothic One"`; b.lineWidth = 6; b.lineJoin = 'round'; b.strokeText(text, 8, BASE); b.fillText(text, 8, BASE); const d = b.getImageData(0, 0, W, H).data; for (let i = 0; i < W * H; i++) fuel[i] = d[i * 4 + 3] > 90 ? 1 : 0; b.clearRect(0, 0, W, H); for (let i = 0; i < 46; i++) step(1); paint(); raf = requestAnimationFrame(draw); });
    return () => { dead = true; cancelAnimationFrame(raf); eye.disconnect(); };
  }, [text]);
  return <span className="art mala"><canvas ref={ref} aria-hidden="true" /><span className="hide">{text}</span></span>;
}

const DRIPS = [[22, 26, 5.5], [47, 14, 4.5], [72, 36, 6], [99, 18, 5], [128, 30, 6], [153, 12, 4.5], [177, 34, 5.5], [204, 20, 5], [232, 38, 6], [258, 16, 4.5], [284, 28, 5.5], [311, 35, 6], [337, 18, 5], [364, 30, 5.5], [391, 16, 5], [418, 34, 6], [443, 20, 4.5]], BITS = ['#ff5f8a', '#ffd23e', '#4fc3c7', '#ffffff', '#b28df2', '#ff8a3c'];
/** Soft serve letters: strawberry sauce creeps down them, sprinkles rain in and stick. */
function Dessert({ text }: { text: string }) {
  const word = (p: object) => <text x="10" y="92" fontSize="80" fontFamily="'Dela Gothic One', sans-serif" textLength="440" lengthAdjust="spacing" {...p}>{text}</text>;
  return <span className="art dessert"><svg viewBox="0 0 462 128" aria-hidden="true"><defs><clipPath id="letters">{word({})}</clipPath></defs>
    {word({ stroke: '#4a0a18', strokeWidth: 11, strokeLinejoin: 'round', fill: '#4a0a18' })}
    <g clipPath="url(#letters)"><rect width="462" height="128" fill="#fff3e2" /><path d="M0 78q24-10 49 0t49 0 49 0 49 0 49 0 49 0 49 0 49 0 49 0 49 0V128H0z" fill="#f6dcc0" /><path d="M0 0h476v52q-14 9-28 0t-28 0-28 0q-14 9-28 0t-28 0-28 0-28 0-28 0-28 0-28 0-28 0-28 0-28 0-28 0-28 0-28 0-28 0z" fill="#ff6f95" />
      {DRIPS.map(([x, l, r], i) => <rect key={i} className="drip" x={x - r} y="44" width={r * 2} height={l + 12} rx={r} fill="#ff6f95" style={{ '--i': i } as CSSProperties} />)}<path d="M0 40q115-9 230 0t230 0" fill="none" stroke="#ffc2d2" strokeWidth="4" strokeDasharray="30 16 12 22" strokeLinecap="round" /></g>
    {Array.from({ length: 34 }, (_, i) => <g key={i} className="sprinkle" style={{ '--i': i, '--s': (i * 37) % 11 } as CSSProperties}><rect x={14 + ((i * 97) % 430)} y={44 + ((i * 29) % 40)} width="11" height="4.500" rx="2.200" fill={BITS[i % BITS.length]} transform={`rotate(${(i * 67) % 180} ${19 + ((i * 97) % 430)} ${46 + ((i * 29) % 40)})`} /></g>)}
    {[72, 204, 364].map((x, i) => <path key={x} className="drop" d={`M${x} 92c3 5 5 7 5 10a5 5 0 0 1-10 0c0-3 2-5 5-10z`} fill="#ff6f95" style={{ '--i': i } as CSSProperties} />)}</svg><span className="hide">{text}</span></span>;
}

const TRAYS: [number, string, string][] = [[34, '#5f9a3a', '#7fb64e'], [128, '#e08a2a', '#f2ad4c'], [222, '#7a4122', '#a35e33'], [316, '#f4e7c6', '#fff6dc'], [410, '#c8452c', '#e46a45']];
/** A cai png stall's lightbox: the tube stutters on, steam drifts up off the trays below. */
function Rice({ text }: { text: string }) {
  return <span className="art rice"><svg viewBox="0 0 520 150" aria-hidden="true">
    <defs><linearGradient id="lb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffdf6" /><stop offset="1" stopColor="#ffeecf" /></linearGradient><filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.2" /></filter></defs>
    {[70, 190, 300, 420].map((x, i) => <path key={x} className="steam" d={`M${x} 150c-10-18 12-30 0-48s10-30 0-46`} fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" filter="url(#soft)" style={{ '--i': i } as CSSProperties} />)}
    <rect x="6" y="8" width="476" height="98" rx="8" fill="#9aa1a6" /><rect x="10" y="12" width="468" height="90" rx="5" fill="#3a3c40" />
    <g className="tube"><rect x="14" y="16" width="460" height="82" rx="3" fill="url(#lb)" /><rect x="14" y="16" width="460" height="82" rx="3" fill="#fff" opacity=".35" className="hum" />
      <text x="244" y="76" textAnchor="middle" fontSize="54" fontFamily="'Dela Gothic One', sans-serif" textLength="420" lengthAdjust="spacingAndGlyphs" fill="#d3211b" stroke="#8a0f0c" strokeWidth="2.5" paintOrder="stroke">{text}</text></g>
    <g transform="rotate(-6 486 28)"><rect x="452" y="4" width="64" height="34" rx="4" fill="#d3211b" /><text x="484" y="28" textAnchor="middle" fontSize="19" fontWeight="700" fill="#fff6dc" fontFamily="'PingFang SC','Heiti SC',sans-serif">经济饭</text></g>
    <rect x="0" y="118" width="520" height="8" rx="3" fill="#b9c0c5" />
    {TRAYS.map(([x, a, b], i) => <g key={x}><rect x={x - 40} y="121" width="80" height="22" rx="3" fill="#8e969c" /><ellipse cx={x} cy="124" rx="34" ry="5.5" fill={a} /><ellipse cx={x - 8 + (i % 2) * 14} cy="122.500" rx="12" ry="3" fill={b} /></g>)}
  </svg><span className="hide">{text}</span></span>;
}
