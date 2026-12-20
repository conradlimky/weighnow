import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
const dir = new URL('./public/assets/', import.meta.url);
/** A short stamp of each model's and picture's contents, for src/assets.ts. */
const stamps = Object.fromEntries(readdirSync(dir).filter((f) => !f.startsWith('.')).map((f) => [f, createHash('sha256').update(readFileSync(new URL(f, dir))).digest('hex').slice(0, 8)]));
export default defineConfig({ plugins: [react()], define: { __ASSETS__: JSON.stringify(stamps) }, server: { port: 5190, strictPort: true }, preview: { port: 5191, strictPort: true }, build: { target: 'es2022' } });
