import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Matrix3, Matrix4, Vector3 } from 'three';

/** Plain float geometry; compressed files store small integers that are awkward to merge. */
export function unpack(src: BufferGeometry, m: Matrix4) {
  const g = new BufferGeometry(), p = src.attributes.position, n = p.count, pos = new Float32Array(n * 3), v = new Vector3(), nm = new Matrix3().getNormalMatrix(m);
  for (let i = 0; i < n; i++) v.fromBufferAttribute(p, i).applyMatrix4(m).toArray(pos, i * 3);
  g.setAttribute('position', new BufferAttribute(pos, 3));
  if (src.attributes.normal) { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) v.fromBufferAttribute(src.attributes.normal, i).applyNormalMatrix(nm).toArray(a, i * 3); g.setAttribute('normal', new BufferAttribute(a, 3)); }
  if (src.attributes.uv) { const a = new Float32Array(n * 2), u = src.attributes.uv; for (let i = 0; i < n; i++) { a[i * 2] = u.getX(i); a[i * 2 + 1] = u.getY(i); } g.setAttribute('uv', new BufferAttribute(a, 2)); }
  g.setIndex(Array.from(src.index!.array)); g.computeBoundingBox(); return g;
}

/** Like `unpack`, keeping the painted colours. Used for blob people. */
export function unpackBody(src: BufferGeometry, m: Matrix4) {
  const g = unpack(src, m), c = src.attributes.color, a = new Float32Array(c.count * 3); for (let i = 0; i < c.count; i++) { a[i * 3] = c.getX(i); a[i * 3 + 1] = c.getY(i); a[i * 3 + 2] = c.getZ(i); }
  g.setAttribute('color', new BufferAttribute(a, 3)); return g;
}

/** One draw call holding many pieces. Space is reserved up front so adding food never reallocates. */
export class Batch extends BufferGeometry {
  verts = 0; idx = 0;
  private P: Float32Array; private N: Int8Array; private U: Float32Array; private C: Uint8Array; private I: Uint32Array;
  constructor(readonly maxV: number, readonly maxI: number, dynamic = false) {
    super(); this.P = new Float32Array(maxV * 3); this.N = new Int8Array(maxV * 4); this.U = new Float32Array(maxV * 2); this.C = new Uint8Array(maxV * 4); this.I = new Uint32Array(maxI);
    this.setAttribute('position', new BufferAttribute(this.P, 3)); this.setAttribute('normal', new BufferAttribute(this.N, 4, true)); this.setAttribute('uv', new BufferAttribute(this.U, 2)); this.setAttribute('color', new BufferAttribute(this.C, 4, true)); this.setIndex(new BufferAttribute(this.I, 1));
    if (dynamic) { for (const a of Object.values(this.attributes)) (a as BufferAttribute).setUsage(DynamicDrawUsage); (this.index as BufferAttribute).setUsage(DynamicDrawUsage); }
    this.setDrawRange(0, 0);
  }
  /** shade(y) gives 0..1 darkness for depth inside a pile. */
  push(g: BufferGeometry, m: Matrix4, shade: (y: number) => number, floor?: (r: number) => number, tint?: readonly number[]) {
    const ix = g.index!.array, c = g.attributes.position.count; if (this.verts + c > this.maxV || this.idx + ix.length > this.maxI) return false;
    this.write(this.verts, g, m, shade, 1, floor, tint); this.show(this.idx, g, this.verts, true); this.verts += c; this.idx += ix.length; this.setDrawRange(0, this.idx); return true;
  }
  /** Show or hide one piece without moving anything else. */
  show(i0: number, g: BufferGeometry, v0: number, on: boolean) { const ix = g.index!.array; if (on) for (let i = 0; i < ix.length; i++) this.I[i0 + i] = ix[i] + v0; else this.I.fill(0, i0, i0 + ix.length); const at = this.index as BufferAttribute; at.addUpdateRange(i0, ix.length); at.needsUpdate = true; }
  private all?: Uint32Array;
  /** Draw only these stretches of what was pushed, packed together, so the graphics chip never sees the rest. */
  lay(runs: [number, number][]) { const all = (this.all ??= this.I.slice(0, this.idx)); let n = 0; for (const [from, count] of runs) { this.I.set(all.subarray(from, from + count), n); n += count; } this.setDrawRange(0, n); const at = this.index as BufferAttribute; at.clearUpdateRanges(); at.addUpdateRange(0, n); at.needsUpdate = true; }
  /** Re-light one piece. */
  tone(v0: number, count: number, s: number) { const k = s * 255; for (let w = v0 * 4; w < (v0 + count) * 4; w += 4) this.C[w] = this.C[w + 1] = this.C[w + 2] = k; const at = this.attributes.color as BufferAttribute; at.addUpdateRange(v0 * 4, count * 4); at.needsUpdate = true; }
  /** Write a piece's vertices at v0. `state` goes to the shader: 1 is raw, down to 0.5 is browned, below 0.5 is fried. */
  write(v0: number, g: BufferGeometry, m: Matrix4, shade: (y: number) => number, state = 1, floor?: (r: number) => number, tint: readonly number[] = [1, 1, 1]) {
    const p = g.attributes.position.array as Float32Array, n = g.attributes.normal.array as Float32Array, u = g.attributes.uv.array as Float32Array, c = p.length / 3, e = m.elements;
    for (let i = 0; i < c; i++) {
      const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], q = (v0 + i) * 3, w = (v0 + i) * 4; let wy = e[1] * x + e[5] * y + e[9] * z + e[13];
      this.P[q] = e[0] * x + e[4] * y + e[8] * z + e[12]; this.P[q + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; if (floor) wy = Math.max(wy, floor(Math.hypot(this.P[q], this.P[q + 2]))); this.P[q + 1] = wy;
      const a = n[i * 3], b = n[i * 3 + 1], d = n[i * 3 + 2], nx = e[0] * a + e[4] * b + e[8] * d, ny = e[1] * a + e[5] * b + e[9] * d, nz = e[2] * a + e[6] * b + e[10] * d, l = 127 / (Math.hypot(nx, ny, nz) || 1);
      this.N[w] = nx * l; this.N[w + 1] = ny * l; this.N[w + 2] = nz * l;
      const s = Math.max(0, Math.min(1, shade(wy))) * 255; this.C[w] = s * tint[0]; this.C[w + 1] = s * tint[1]; this.C[w + 2] = s * tint[2]; this.C[w + 3] = 255 * state;
      this.U[(v0 + i) * 2] = u[i * 2]; this.U[(v0 + i) * 2 + 1] = u[i * 2 + 1];
    }
    for (const [a, size] of [['position', 3], ['normal', 4], ['uv', 2], ['color', 4]] as const) { const at = this.attributes[a] as BufferAttribute; at.addUpdateRange(v0 * size, c * size); at.needsUpdate = true; }
  }
  clear() { this.verts = this.idx = 0; this.setDrawRange(0, 0); }
}
