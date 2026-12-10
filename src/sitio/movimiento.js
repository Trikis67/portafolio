/* Movimiento de la página (todo se apaga con "reducir movimiento" y casi todo en táctiles):
   - el titular de la portada sube palabra por palabra (el único momento coreografiado fuerte)
   - las cifras de la portada cuentan desde cero
   - la imagen de cada proyecto se destapa al entrar
   - una línea de avance en la cabecera y una cinta con el stack que corre sola
   Regla de rendimiento: nada cambia variables CSS en :root por cuadro; solo transform/opacity en elementos sueltos. */
import { $, $$, quieto } from './ui.js';


/* parte los titulares en palabras dentro de una ranura (el texto sigue completo para lectores de pantalla) */
function partirTitulares() {
  $$('h1').forEach(h => {
    if (h.dataset.partido) return; h.dataset.partido = 1; h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    let i = 0;
    const envolver = nodo => {
      [...nodo.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const f = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return; if (/^\s+$/.test(p)) { f.append(p); return; }
            const r = document.createElement('span'); r.className = 'ranura'; r.setAttribute('aria-hidden', 'true');
            const w = document.createElement('span'); w.className = 'pal'; w.style.setProperty('--n', i++); w.textContent = p; r.append(w); f.append(r);
          });
          n.replaceWith(f);
        } else if (n.nodeType === 1) envolver(n);
      });
    };
    envolver(h); h.classList.add('partido');
    /* cuando terminan de entrar las palabras, una sola luz de metal recorre la frase completa (como el barrido de la medalla) */
    setTimeout(() => h.classList.add('brillo-unico'), 900 + i * 55);
  });
}

function contar() {
  $$('.cifras dd').forEach(dd => {
    const m = dd.textContent.match(/^(\D*)([\d.,]+)(.*)$/); if (!m) return;
    const fin = parseFloat(m[2].replace(',', '.')), pre = m[1], post = m[3];
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const t0 = performance.now(), dur = 1400;
      const paso = t => { const k = Math.min(1, (t - t0) / dur), ease = 1 - Math.pow(1 - k, 4); dd.textContent = pre + Math.round(fin * ease) + post; if (k < 1) requestAnimationFrame(paso); else dd.classList.add('acunada'); };   /* al terminar, la cifra queda "acuñada" con un brillo */
      requestAnimationFrame(paso);
    });
    io.observe(dd);
  });
}

function avance() {
  const barra = document.createElement('div'); barra.className = 'avance'; barra.setAttribute('aria-hidden', 'true'); $('#cab')?.append(barra);
  let pend = false;
  const poner = () => { pend = false; const k = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight); barra.style.transform = `scaleX(${k})`; };
  addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(poner); } }, { passive: true }); poner();
}

/* línea de la trayectoria que se llena al bajar; un solo manejador de scroll por cuadro */
function alBajar() {
  const linea = $('.linea'), pasos = linea ? $$('li', linea) : [];
  let pend = false;
  const poner = () => {
    pend = false; const H = innerHeight;
    if (linea) {
      const r = linea.getBoundingClientRect(), k = Math.min(1, Math.max(0, (H * 0.62 - r.top) / r.height));
      linea.style.setProperty('--llena', k.toFixed(3));
      pasos.forEach(li => li.classList.toggle('encendido', li.getBoundingClientRect().top < H * 0.62));
    }
  };
  addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(poner); } }, { passive: true });
  addEventListener('resize', poner); poner();
}

/* en táctiles, tocar una tecnología la enciende (y apaga la anterior) */
function tocarTecs() {
  let prev = null;
  $$('.tec').forEach(t => t.addEventListener('click', () => { prev?.classList.remove('encendida'); if (prev !== t) { t.classList.add('encendida'); prev = t; } else prev = null; }));
}

/* índices para que las cosas entren una tras otra */
function escalonar() {
  $$('.pasos li').forEach((e, i) => e.style.setProperty('--n', i));
  $$('.stack span').forEach((e, i) => e.style.setProperty('--n', i));
}

export function iniciarMovimiento() {
  avance(); escalonar(); tocarTecs();
  if (!quieto) alBajar(); else $$('.linea li').forEach(li => li.classList.add('encendido'));
  if (quieto) return;
  partirTitulares(); contar();
  /* (sin botones magnéticos, tarjetas que se inclinan ni luz que persigue al cursor: adornos sin propósito) */
}
