/* trikis.nl — entrada del sitio. El texto y los proyectos están en el HTML; esto solo añade la interacción. */
import { iniciarUI, copiar } from './ui.js';
import { iniciarPuntero, iniciarCorreo } from './puntero.js';
import { iniciarIntro } from './intro.js';
import { iniciarCaso } from './caso.js';
import { revelar } from './revela.js';
import { iniciarVisor } from './visor.js';
import { iniciarTerminal } from './terminal.js';
import { iniciarMovimiento } from './movimiento.js';
import { iniciarGuilloche } from './guilloche.js';
import { iniciarFondo, iniciarMonedasAvance } from './fondo.js';
import { iniciarSonido } from './sonido.js';
import { iniciarCV } from './cv.js';
import { iniciarFirma, iniciarBanner } from './firma.js';
import { iniciarMercurio } from './mercurio.js';

iniciarSonido(); iniciarCV(); iniciarCorreo(copiar); iniciarPuntero(); iniciarCaso(); iniciarFirma(); iniciarBanner(); iniciarMercurio();
document.querySelectorAll('.yo-lead, .yo-txt > p:not(.yo-lead)').forEach(p => revelar(p));
import("./mascota.js").then(m => m.iniciarMascota()).catch(() => {});

iniciarMovimiento();
iniciarUI();
requestAnimationFrame(() => setTimeout(iniciarGuilloche, 0));   /* el grabado, después del primer pintado */
iniciarVisor();
iniciarTerminal();
iniciarMonedasAvance();
/* el fondo 3D arranca cuando el navegador queda libre, para no competir con la entrada de la portada */
setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(iniciarFondo, { timeout: 1500 }) : iniciarFondo()), 400);

/* La medalla 3D empieza a descargarse justo después del primer pintado (el texto ya se ve);
   mientras llega, en su lugar se ve el contorno de la moneda brillando. */
/* la escultura del perro (Sobre mí) se descarga cuando la sección está a una pantalla de distancia */
const esc = document.getElementById('escultura');
if (esc && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); import('./perro.js').then(m => m.iniciarPerro()).catch(err => console.warn('Escultura 3D no disponible:', err)); }, { rootMargin: '100% 0px' });
  io.observe(esc);
}

const medalla = import('./gota.js');   /* la gota de metal líquido: la descarga empieza ya, en paralelo */
/* el trabajo pesado empieza cuando las fuentes están listas y el texto de la portada ya entró,
   para no congelar su animación; mientras tanto se ve el contorno brillante de la moneda */
const arrancar = () => medalla.then(m => m.iniciarGota()).catch(e => console.warn('Gota 3D no disponible:', e));
/* con la intro en pantalla la gota se prepara de inmediato (la intro la espera); sin intro, después del texto */
if (iniciarIntro()) addEventListener('intro-choque', () => setTimeout(arrancar, 150), { once: true });
else Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]).then(() =>
  setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(arrancar, { timeout: 600 }) : arrancar()), 700));

/* hojas de proyectos y scroll suave: solo en computadora con mouse y con movimiento (en celular el scroll nativo es mejor) */
if (!document.documentElement.classList.contains('quieto') && matchMedia('(pointer:fine) and (min-width:900px)').matches)
  import('./hojas.js').then(m => m.iniciarHojas()).catch(e => console.warn('Hojas no disponibles:', e));

/* Firma para quien abra la consola (F12) */
console.log('%cTrikis%c · Luis Gabriel Solís García · trikis.nl\n© 2026 Todos los derechos reservados. Diseño, código y 3D propios: no se permite copiarlos sin permiso escrito.\n¿Buscas a alguien para tu proyecto? gabrielsolis8002@icloud.com',
  'font:600 22px Georgia,serif;color:#e6b05c', 'font:13px system-ui;color:#b3a690');
