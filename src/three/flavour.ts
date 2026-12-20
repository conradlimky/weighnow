/** A small picture of what a soft-serve flavour tastes of, in a white badge, for the card over its tap. Picked from words in the name. */
type Ctx = CanvasRenderingContext2D;
const blob = (x: Ctx, cx: number, cy: number, rx: number, ry: number, c: string, a = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, a, 0, 7); x.fillStyle = c; x.fill(); };
const leaf = (x: Ctx, cx: number, cy: number, r: number, a: number, c = '#5f9a3a') => { x.save(); x.translate(cx, cy); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(r * 0.5, -r * 0.45, r, 0); x.quadraticCurveTo(r * 0.5, r * 0.45, 0, 0); x.fillStyle = c; x.fill(); x.restore(); };
const seeds = (x: Ctx, cx: number, cy: number, r: number, c: string, n: number, s: number) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + s, d = r * Math.sqrt((i + 0.5) / n); blob(x, cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * 0.09, r * 0.06, c, a); } };
const swirl = (x: Ctx, cx: number, cy: number, r: number, c: string) => { for (const [dy, w] of [[0.45, 0.62], [0.08, 0.48], [-0.25, 0.32]]) blob(x, cx, cy + dy * r, w * r, 0.24 * r, c); blob(x, cx, cy - 0.5 * r, 0.12 * r, 0.14 * r, c); x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(cx - 0.62 * r, cy + 0.6 * r, 1.24 * r, 0.06 * r); };

const ART: [RegExp, (x: Ctx, r: number, c: string) => void][] = [
  [/peach/i, (x, r) => { blob(x, -0.2 * r, 0.1 * r, 0.46 * r, 0.52 * r, '#ffb07a'); blob(x, 0.2 * r, 0.1 * r, 0.46 * r, 0.52 * r, '#ff9a6a'); leaf(x, 0, -0.42 * r, 0.42 * r, -0.7); }],
  [/mango/i, (x, r) => { blob(x, 0, 0.08 * r, 0.62 * r, 0.5 * r, '#ffb52a', -0.5); blob(x, -0.2 * r, -0.05 * r, 0.2 * r, 0.14 * r, 'rgba(255,255,255,.45)', -0.5); leaf(x, 0.25 * r, -0.4 * r, 0.42 * r, -0.6); }],
  [/strawberr|starry/i, (x, r) => { x.beginPath(); x.moveTo(0, 0.7 * r); x.bezierCurveTo(-0.85 * r, 0.05 * r, -0.55 * r, -0.55 * r, 0, -0.38 * r); x.bezierCurveTo(0.55 * r, -0.55 * r, 0.85 * r, 0.05 * r, 0, 0.7 * r); x.fillStyle = '#e4303c'; x.fill(); seeds(x, 0, 0.02 * r, 0.42 * r, '#ffe08a', 9, 0.3); for (const a of [-1.1, -0.4, 0.3]) leaf(x, 0, -0.38 * r, 0.34 * r, a - 1.2, '#3f8f3a'); }],
  [/coconut/i, (x, r) => { blob(x, 0, 0, 0.66 * r, 0.6 * r, '#7a4a28'); blob(x, 0, 0.02 * r, 0.5 * r, 0.45 * r, '#fffaf0'); blob(x, 0, 0.02 * r, 0.2 * r, 0.18 * r, '#f1ead8'); }],
  [/a[cç]a[ií]/i, (x, r) => { for (const [dx, dy] of [[-0.3, 0.18], [0.3, 0.18], [0, -0.18], [0, 0.48]]) { blob(x, dx * r, dy * r, 0.3 * r, 0.3 * r, '#4a1d48'); blob(x, (dx - 0.08) * r, (dy - 0.09) * r, 0.08 * r, 0.06 * r, 'rgba(255,255,255,.4)'); } leaf(x, 0.05 * r, -0.42 * r, 0.42 * r, -0.8); }],
  [/matcha/i, (x, r) => { leaf(x, -0.62 * r, 0.42 * r, 1.25 * r, -0.65, '#6f9a3a'); x.strokeStyle = '#4f7a26'; x.lineWidth = 0.06 * r; x.beginPath(); x.moveTo(-0.55 * r, 0.36 * r); x.lineTo(0.3 * r, -0.36 * r); x.stroke(); }],
  [/taro/i, (x, r) => { blob(x, 0, 0.08 * r, 0.5 * r, 0.62 * r, '#8e6fb0', 0.3); for (const k of [-0.25, 0.05, 0.35]) { x.strokeStyle = '#6a4a8a'; x.lineWidth = 0.05 * r; x.beginPath(); x.ellipse(0, k * r, 0.42 * r, 0.1 * r, 0.3, 0.2, 2.9); x.stroke(); } leaf(x, 0, -0.5 * r, 0.4 * r, -1.9); }],
  [/cookies|biscoff|cookie/i, (x, r) => { blob(x, 0, 0, 0.66 * r, 0.66 * r, '#c98d4c'); seeds(x, 0, 0, 0.5 * r, '#3b2013', 7, 1.1); for (let i = 0; i < 7; i++) { const a = i * 2.4 + 1.1, d = 0.5 * r * Math.sqrt((i + 0.5) / 7); blob(x, Math.cos(a) * d, Math.sin(a) * d, 0.09 * r, 0.08 * r, '#3b2013'); } }],
  [/choc/i, (x, r) => { x.save(); x.rotate(-0.25); x.fillStyle = '#4a2414'; x.beginPath(); x.roundRect(-0.55 * r, -0.62 * r, 1.1 * r, 1.24 * r, 0.12 * r); x.fill(); x.strokeStyle = '#6b3a20'; x.lineWidth = 0.07 * r; for (const k of [-0.2, 0.2]) { x.beginPath(); x.moveTo(-0.55 * r, k * r); x.lineTo(0.55 * r, k * r); x.stroke(); } x.beginPath(); x.moveTo(0, -0.62 * r); x.lineTo(0, 0.62 * r); x.stroke(); x.restore(); }],
  [/vanilla/i, (x, r) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; blob(x, Math.cos(a) * 0.36 * r, Math.sin(a) * 0.36 * r, 0.34 * r, 0.2 * r, '#fbe7a6', a); } blob(x, 0, 0, 0.17 * r, 0.17 * r, '#e8b34a'); }],
  [/butterscotch|caramel/i, (x, r) => { for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 0.35 * r, 0); x.lineTo(s * 0.75 * r, -0.3 * r); x.lineTo(s * 0.75 * r, 0.3 * r); x.fillStyle = '#e8a23a'; x.fill(); } blob(x, 0, 0, 0.44 * r, 0.36 * r, '#d98a2a'); blob(x, -0.12 * r, -0.12 * r, 0.14 * r, 0.08 * r, 'rgba(255,255,255,.5)'); }],
  [/apple/i, (x, r) => { blob(x, -0.24 * r, 0.12 * r, 0.42 * r, 0.52 * r, '#9cc94a'); blob(x, 0.24 * r, 0.12 * r, 0.42 * r, 0.52 * r, '#9cc94a'); x.fillStyle = '#6b4022'; x.fillRect(-0.04 * r, -0.62 * r, 0.08 * r, 0.3 * r); leaf(x, 0.04 * r, -0.45 * r, 0.36 * r, -0.5); }],
  [/guava/i, (x, r) => { blob(x, 0, 0, 0.66 * r, 0.6 * r, '#9bc04a'); blob(x, 0, 0, 0.54 * r, 0.48 * r, '#ff8f86'); seeds(x, 0, 0, 0.3 * r, '#fff0d8', 8, 0.5); }],
  [/sesame/i, (x, r) => { blob(x, 0, 0, 0.62 * r, 0.62 * r, '#3a3536'); seeds(x, 0, 0, 0.5 * r, '#f3ead8', 9, 0.2); }],
  [/soy/i, (x, r) => { for (const s of [-1, 1]) blob(x, s * 0.28 * r, s * 0.1 * r, 0.32 * r, 0.42 * r, '#e9cf8f', s * 0.4); }],
];

export function flavour(x: Ctx, name: string, colour: string, cx: number, cy: number, r: number) {
  x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = r * 0.08; x.strokeStyle = 'rgba(23,19,15,.18)'; x.stroke(); x.translate(cx, cy);
  const art = ART.find(([re]) => re.test(name)); if (art) art[1](x, r * 0.78, colour); else swirl(x, 0, 0, r * 0.78, colour);
  x.restore();
}
