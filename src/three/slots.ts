import { Euler, Matrix4, Plane, Quaternion, Ray, Vector3 } from 'three';
import type { Bay, Counter, Shop } from '../data/types';

// Must match art/kit.py (metres; the game's z is Blender's -y).
export const CX0 = -3.7, BAY = 1.42, FY = 8.95, FW = 9.3, TW = 0.43, TD = 0.36;
export const bayX = (b: number) => CX0 + BAY * (b + 0.5);
const TILT = (34 * Math.PI) / 180, LEAN = (10 * Math.PI) / 180, TUBS = [[0.93, FY + 0.2], [1.27, FY + 0.4], [1.61, FY + 0.6]], BOWLS = [[0.92, FY + 0.12], [1.05, FY + 0.49], [1.18, FY + 0.86]];
/** The buffet island is one flat, low counter, two rows deep: the front row takes the larger half. */
export const ISLE_Y = 0.74, ISLE_ROWS = [FY + 0.18, FY + 0.52], STRIP = FY + 0.27;
export function isleSpots(n: number) { const front = Math.ceil(n / 2), out: [number, number][] = []; for (const [row, k] of [[0, front], [1, n - front]]) { const gap = k > 3 ? 0.34 : 0.44; for (let j = 0; j < k; j++) out.push([(j - (k - 1) / 2) * gap, row]); } return out; }
/** Soft-serve machines: up to two in a section, two flavours each. */
export const MACHINE = BAY / 2, TAP = 0.12;
export const machineX = (k: number, n: number, pitch = MACHINE) => (Math.floor(k / 2) - (n - 1) / 2) * pitch;
export const SPOUT_Y = 1.205, GRID_Y = 0.994;
/** Where a sauce fountain's nozzle is, from the middle of its base. */
export const NOZZLE = new Vector3(0, 0.33, 0.1);
export type SlotKind = Counter | 'fountain';
/**
 * One tub, topping bowl, spout or sauce fountain: where it is, where its label goes, and how to tell if a ray points at it.
 * Every section is built as if it stood at the back wall with its middle at x = 0, then `frame` carries it to where it really is.
 */
export interface Slot { id: string; bay: number; kind: SlotKind; at: Matrix4; label: Matrix4; w: number; h: number; frame: Matrix4; inv: Matrix4; local: Matrix4; tip: Vector3 }

/** Where section `b` stands. Shops without their own plan keep the row along the back. */
export function bayOf(shop: Shop, b: number): Bay { return shop.scene.layout.bays?.[b] ?? { x: bayX(b), z: -FY, yaw: 0 }; }
export function frameOf(bay: Bay) { return new Matrix4().makeTranslation(bay.x, 0, bay.z).multiply(new Matrix4().makeRotationY(bay.yaw)).multiply(new Matrix4().makeTranslation(0, 0, FY)); }

export function slotsFor(shop: Shop): Slot[] {
  const out: Slot[] = []; let i = 0; const one = new Vector3(1, 1, 1);
  shop.sections.forEach((s, bay) => {
    const where = bayOf(shop, bay), frame = frameOf(where), inv = frame.clone().invert(), isle = !!where.isle, n = Math.ceil(s.count / 2), spots = isleSpots(s.count);
    const put = (id: string, kind: SlotKind, local: Matrix4, label: Matrix4, w: number, h: number, tip: Vector3) => out.push({ id, bay, kind, local, at: frame.clone().multiply(local), label: frame.clone().multiply(label), w, h, frame, inv, tip: tip.applyMatrix4(frame) });
    for (let k = 0; k < s.count; k++) {
      const g = shop.ingredients[i++], id = g.id;
      if (s.kind === 'spouts') { // machines sit in the middle of their section, two flavours each
        const c = machineX(k, n, where.pitch), d = k % 2 ? 1 : -1, x = c + d * TAP;
        put(id, 'spouts', new Matrix4().makeTranslation(x, SPOUT_Y, -(FW + 0.11)), new Matrix4().makeRotationX(-0.05).setPosition(c + d * 0.155, 1.72, -(FW - 0.05)), 0.277, 0.2, new Vector3(x, SPOUT_Y, -(FW + 0.11))); continue;
      }
      let x: number, y: number, z: number, back = false;
      if (isle && where.gap) { x = (k - (s.count - 1) / 2) * where.gap; y = ISLE_Y; z = STRIP; } else if (isle) { const [sx, row] = spots[k]; x = sx; y = ISLE_Y; z = ISLE_ROWS[row]; back = row === 1; } else { const r = Math.floor(k / 3); [y, z] = (s.kind === 'tubs' ? TUBS : BOWLS)[r]; x = ((k % 3) - 1) * 0.445; }
      const tub = s.kind === 'tubs';
      // Front-row cards lie in front of their bowl; on the flat island the back row's stand up behind it, where the front row can't hide them.
      const card = (p: Vector3) => back ? new Matrix4().makeRotationX(-0.3).setPosition(p.x, p.y + 0.21, p.z - 0.125) : new Matrix4().makeRotationX(tub ? -0.36 : -0.62).setPosition(p.x, p.y + (tub ? -0.083 : isle ? 0.05 : 0.014), p.z + (tub ? 0.262 : 0.196));
      if (g.pour === 'sauce') { // a sauce fountain stands where a bowl would
        const p = new Vector3(x, y, -z); put(id, 'fountain', new Matrix4().makeTranslation(x, y, -z), back ? card(p.clone().setY(y + 0.245)) : card(p), 0.35, 0.1025, NOZZLE.clone().add(p)); continue;
      }
      const at = new Matrix4().compose(new Vector3(x, y, -z), new Quaternion().setFromEuler(new Euler(tub ? TILT : LEAN, 0, 0)), one), p = new Vector3().setFromMatrixPosition(at);
      put(id, s.kind, at, card(p), tub ? 0.424 : 0.35, tub ? 0.124 : 0.1025, p.clone());
    }
  }); return out;
}
const v = new Vector3(), inv = new Matrix4(), r = new Ray(), up = new Plane(), UP = new Vector3(0, 1, 0), front = new Plane(new Vector3(0, 0, 1), FW);
export function pointsAt(ray: Ray, s: Slot) {
  if (s.kind === 'spouts') { r.copy(ray).applyMatrix4(s.inv); if (!r.intersectPlane(front, v)) return false; const x = s.local.elements[12], side = k(s); return (v.x - x) * side < 0.2 && (v.x - x) * side > -0.115 && v.y > 0.86 && v.y < 1.84; }
  if (s.kind === 'fountain') return ray.distanceToPoint(v.setFromMatrixPosition(s.at).add(UP.clone().multiplyScalar(0.17))) < 0.15;
  inv.copy(s.at).invert(); r.copy(ray).applyMatrix4(inv); if (!r.intersectPlane(up.set(UP, s.kind === 'tubs' ? -0.07 : -0.08), v)) return false;
  return s.kind === 'tubs' ? Math.abs(v.x) < TW / 2 + 0.007 && v.z > -TD / 2 - 0.03 && v.z < TD / 2 + 0.1 : Math.hypot(v.x, v.z) < 0.172 || (Math.abs(v.x) < 0.18 && v.z > 0.1 && v.z < 0.25);
}
/** Which side of its machine a spout is on. */
const k = (s: Slot) => Math.sign(new Vector3().setFromMatrixPosition(s.frame.clone().invert().multiply(s.label)).x - s.local.elements[12]) || 1;
