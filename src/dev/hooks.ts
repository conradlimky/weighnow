import type { Draft } from '../core/recipes';
import type { Shop } from '../data/types';
import type { View } from '../three/engine';

/** Where the game hands itself to the debug panel. Only filled in, and only read, in the development build. */
export const dev: {
  app?: { open(shop: Shop, draft: Draft | null): void; home(): void; menu(which: 'me' | 'settings'): void };
  shop?: { shop: Shop; draft: Draft; view: View; phase: string; engine: unknown; set(d: Draft): void; jump(v: View): void; finish(): void; fail(how: 'failed' | 'away'): void };
} = {};
