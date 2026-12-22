import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
const dir = new URL('./public/assets/', import.meta.url), inbox = new URL('./notes/new/', import.meta.url);
/** A short stamp of each model's and picture's contents, for src/assets.ts. */
const stamps = Object.fromEntries(readdirSync(dir).filter((f) => !f.startsWith('.')).map((f) => [f, createHash('sha256').update(readFileSync(new URL(f, dir))).digest('hex').slice(0, 8)]));

/** Development server only: saves notes sent from inside the game (src/dev). Only this computer may write them, and only from the game's own page. */
const notes: Plugin = { name: 'notes', apply: 'serve', configureServer(server) {
  server.middlewares.use('/__note', (req, res) => {
    const end = (code: number) => { res.statusCode = code; res.end(); }, from = req.socket.remoteAddress ?? ''; let host = ''; try { host = new URL(req.headers.origin ?? '').host; } catch { /* no page sent it */ }
    if (req.method !== 'POST' || !/^(::1|(::ffff:)?127\.0\.0\.1)$/.test(from) || !host || host !== req.headers.host || req.headers['content-type'] !== 'application/json') return end(403);
    const parts: Buffer[] = []; let size = 0; req.on('data', (d: Buffer) => { size += d.length; if (size > 40e6) { end(413); req.destroy(); } else parts.push(d); });
    req.on('end', () => { try {
      const { png, text, state } = JSON.parse(Buffer.concat(parts).toString()) as Record<string, unknown>; if (typeof png !== 'string' || typeof text !== 'string' || typeof state !== 'string' || !text.trim()) return end(400);
      const d = new Date(), name = new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 23).replace('T', '_').replace(/[:.]/g, '-'); mkdirSync(inbox, { recursive: true });
      // The picture goes first: whoever is listening wakes up when the .md appears.
      writeFileSync(new URL(`${name}.png`, inbox), Buffer.from(png.replace(/^data:image\/png;base64,/, ''), 'base64')); writeFileSync(new URL(`${name}.md`, inbox), `# Note ${name}\n\n${text}\n\n## Where\n\n- Screenshot: ${name}.png\n${state}\n`); end(204);
    } catch { end(400); } });
  });
} };

// `--mode playtest` is the finished game with one addition: tests can reach the 3D engine.
export default defineConfig(({ mode }) => ({ plugins: [react(), notes], define: { __ASSETS__: JSON.stringify(stamps), __PLAYTEST__: JSON.stringify(mode === 'playtest') }, server: { port: 5190, strictPort: true, watch: { ignored: ['**/notes/**', '**/dist-test/**'] } }, preview: { port: 5191, strictPort: true }, build: { target: 'es2022', outDir: mode === 'playtest' ? 'dist-test' : 'dist' } }));
