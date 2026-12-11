/* trikis.nl — entrada del sitio. El texto y los proyectos están en el HTML; esto solo añade la interacción. */
import { iniciarUI } from './ui.js';
import { iniciarVisor } from './visor.js';
import { iniciarTerminal } from './terminal.js';
import { iniciarMovimiento } from './movimiento.js';
import { iniciarPaleta } from './paleta.js';
import { iniciarGuilloche } from './guilloche.js';

iniciarPaleta();
iniciarMovimiento();
iniciarUI();
requestAnimationFrame(() => setTimeout(iniciarGuilloche, 0));   /* el grabado, después del primer pintado */
iniciarVisor();
iniciarTerminal();

/* La medalla 3D empieza a descargarse justo después del primer pintado (el texto ya se ve);
   mientras llega, en su lugar se ve el contorno de la moneda brillando. */
/* la escultura del perro (Sobre mí) se descarga cuando la sección está a una pantalla de distancia */
const esc = document.getElementById('escultura');
if (esc && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); import('./perro.js').then(m => m.iniciarPerro()).catch(err => console.warn('Escultura 3D no disponible:', err)); }, { rootMargin: '100% 0px' });
  io.observe(esc);
}

const medalla = import('./medalla.js');   /* la descarga empieza ya, en paralelo */
/* el trabajo pesado empieza cuando las fuentes están listas y el texto de la portada ya entró,
   para no congelar su animación; mientras tanto se ve el contorno brillante de la moneda */
const arrancar = () => medalla.then(m => m.iniciarMedalla()).catch(e => console.warn('Medalla 3D no disponible:', e));
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]).then(() =>
  setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(arrancar, { timeout: 600 }) : arrancar()), 700));

/* Firma para quien abra la consola (F12) */
console.log('%cTrikis%c · Luis Gabriel Solís García · trikis.nl\n© 2026 Todos los derechos reservados. Diseño, código y 3D propios: no se permite copiarlos sin permiso escrito.\n¿Buscas a alguien para tu proyecto? gabrielsolis8002@icloud.com',
  'font:600 22px Georgia,serif;color:#e6b05c', 'font:13px system-ui;color:#b3a690');
