import { useEffect, useRef } from 'react';
import { CanvasTexture, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Scene, WebGLRenderer } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { calm, type Look } from '../core/settings';
import { asset } from '../assets';
import { Figure, readParts } from '../three/figure';

/** The character in front of the mirror. Drag to turn them round. */
export default function Mirror({ look, glad }: { look: Look; glad: number }) {
  const ref = useRef<HTMLCanvasElement>(null), me = useRef<Figure | null>(null), want = useRef(look), hop = useRef(0); want.current = look;
  useEffect(() => { me.current?.dress(look); hop.current = Math.max(hop.current, 0.25); }, [look]);
  useEffect(() => { if (glad) { me.current?.cheer(1.3); hop.current = 1; } }, [glad]);
  useEffect(() => {
    const c = ref.current!; let r: WebGLRenderer; try { r = new WebGLRenderer({ canvas: c, antialias: true, alpha: true }); } catch { return; } const scene = new Scene(), cam = new PerspectiveCamera(26, 1, 0.1, 20); let raf = 0, was = 0, t = 0, turn = 0.35, held: number | null = null, dead = false; const stop = new AbortController(), o = { signal: stop.signal };
    cam.position.set(0, 0.95, -4.1); cam.lookAt(0, 0.66, 0);
    const s = document.createElement('canvas'); s.width = s.height = 64; const x = s.getContext('2d')!, g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(60,20,10,.42)'); g.addColorStop(1, 'rgba(60,20,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const shadow = new Mesh(new PlaneGeometry(0.95, 0.95).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: new CanvasTexture(s), transparent: true, depthWrite: false })); scene.add(shadow);
    const size = () => { const b = c.getBoundingClientRect(); if (!b.width) return; r.setPixelRatio(Math.min(2, devicePixelRatio)); r.setSize(b.width, b.height, false); cam.aspect = b.width / b.height; cam.fov = cam.aspect < 0.75 ? 34 : 26; cam.updateProjectionMatrix(); }; const ro = new ResizeObserver(size); ro.observe(c); size();
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(asset('blob.glb')).then((f) => { if (dead) return; const m = new Figure(readParts(f)); m.dress(want.current); m.arms.forEach((a, i) => a.rotation.set(-0.55, (i ? 1 : -1) * -0.25, 0)); me.current = m; scene.add(m); });
    c.addEventListener('pointerdown', (e) => { held = e.clientX; c.setPointerCapture(e.pointerId); }, o); c.addEventListener('pointermove', (e) => { if (held === null) return; turn += (e.clientX - held) * 0.012; held = e.clientX; }, o); for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { held = null; }, o);
    const draw = (now: number) => { raf = requestAnimationFrame(draw); const dt = Math.min(0.05, (now - was) / 1000); was = now; const m = me.current; if (!m) return; const still = calm(); t += still ? 0 : dt; hop.current = Math.max(0, hop.current - dt); const h = still ? 0 : Math.abs(Math.sin(hop.current * 8)) * 0.1 * Math.min(1, hop.current * 2); m.rotation.y = turn + (still ? 0 : Math.sin(t * 0.7) * 0.16); m.position.y = h; m.squash(1 + Math.sin(t * 2.2) * 0.008 - (h > 0 && h < 0.02 ? 0.05 : 0), 1); m.arms.forEach((a, i) => { a.rotation.x += ((hop.current > 0.3 ? 1.7 : -0.55 + Math.sin(t * 2.2 + i) * 0.05) - a.rotation.x) * Math.min(1, dt * 12); }); shadow.scale.setScalar(1 - h); m.live(still ? 0 : dt); r.render(scene, cam); };
    raf = requestAnimationFrame(draw); return () => { dead = true; cancelAnimationFrame(raf); stop.abort(); ro.disconnect(); me.current = null; r.dispose(); };
  }, []);
  return <canvas ref={ref} aria-label="Your character" />;
}
