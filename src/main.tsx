import '@fontsource/dela-gothic-one/latin-400.css';
import '@fontsource-variable/onest/wght.css';
import './app.css';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import { asset } from './assets';
for (const n of ['icons', 'icons-toppings']) document.documentElement.style.setProperty(`--${n}`, `url(${asset(`${n}.webp`)})`);
createRoot(document.getElementById('root')!).render(<App />);
if (import.meta.env.PROD && 'serviceWorker' in navigator) addEventListener('load', () => void navigator.serviceWorker.register('/sw.js').catch(() => {}));
