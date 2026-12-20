import { hideout } from './hideout';
import { gongyuan, ocd, piaoxiang, yangguofu, zhangliang } from './mala';
import { ahcai, sogurt, yochi, yogeek } from './dessert';
import type { Shop } from './types';
export const shops: Shop[] = [hideout, yangguofu, gongyuan, zhangliang, piaoxiang, ocd, yochi, sogurt, yogeek, ahcai];
export const shopById = (id: unknown) => shops.find((s) => s.id === id);
export const ingredientById = (id: string) => { for (const s of shops) { const i = s.ingredients.find((g) => g.id === id); if (i) return i; } };
