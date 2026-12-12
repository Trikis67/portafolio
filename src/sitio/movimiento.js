/* Movimiento de la página (todo se apaga con "reducir movimiento" y casi todo en táctiles):
   - el titular de la portada sube palabra por palabra (el único momento coreografiado fuerte)
   - las cifras de la portada cuentan desde cero
   - la imagen de cada proyecto se destapa al entrar
   - una línea de avance en la cabecera; las capturas de proyectos se desplazan un poco dentro de su marco al bajar
   - la firma grabada del pie se destapa al llegar al final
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
    /* ola, no metrónomo: los retrasos se acortan hacia el final (0 → 360 ms con curva de salida) */
    const pals = [...h.querySelectorAll('.pal')], N = pals.length;
    pals.forEach((p, n) => { const k = N > 1 ? n / (N - 1) : 0; p.style.setProperty('--d', Math.round(360 * (1 - Math.pow(1 - k, 2))) + 'ms'); });
    /* la luz de metal cae justo cuando aterriza la última palabra (360 ms + 700 ms) */
    setTimeout(() => h.classList.add('brillo-unico'), 1080);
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

/* Todo lo que depende del scroll, en un solo manejador por cuadro (solo toca elementos en pantalla):
   - la luz de metal del titular sigue al scroll al salir de la portada
   - las rosetas grabadas de cada sección giran despacio
   - "¿Tienes una idea? Hablemos." crece suavemente al llegar
   - la línea de la trayectoria se llena y enciende sus puntos */
function alBajar() {
  const linea = $('.linea'), pasos = linea ? $$('li', linea) : [];
  const h1 = $('.inicio h1'), inicio = $('.inicio'), secciones = $$('main > .seccion'), hablemos = $('.contacto h2');
  /* capturas con profundidad: solo en equipos con fuerza (en modo ligero se quedan quietas) */
  const capturas = document.documentElement.classList.contains('lite') ? [] : $$('.proy-media img');
  /* hojas de proyectos: capa de sombra que GSAP oscurece cuando la siguiente hoja la tapa (hojas.js) */
  const hojas = $$('#proyectos .proy[data-papel]');
  hojas.forEach(h => { const t = document.createElement('span'); t.className = 'proy-tapa'; t.setAttribute('aria-hidden', 'true'); h.append(t); });
  let pend = false;
  const poner = () => {
    pend = false; const H = innerHeight;
    /* titular: cuando termina su barrido inicial, la luz queda atada al scroll (de izquierda a derecha al bajar) */
    if (h1 && h1.classList.contains('luz-scroll')) {
      const k = Math.min(1, Math.max(0, scrollY / Math.max(1, inicio.offsetHeight * 0.7)));
      h1.style.setProperty('--lp', (100 - k * 100).toFixed(1) + '%');
    }
    secciones.forEach(s => {
      const r = s.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return;
      const ro = s.querySelector(':scope > .roseta-fondo'); if (ro) ro.style.rotate = (-r.top * 0.04).toFixed(2) + 'deg';
    });
    capturas.forEach(img => {
      const r = img.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return;
      /* de +3 % (entrando por abajo) a -3 % del alto del marco (saliendo por arriba) */
      const k = (r.top + r.height / 2 - H / 2) / (H / 2 + r.height / 2);
      img.style.translate = `0 ${(k * r.height * 0.03).toFixed(1)}px`;
    });
    if (hablemos) {
      const r = hablemos.getBoundingClientRect(), k = Math.min(1, Math.max(0, (H - r.top) / (H * 0.6)));
      hablemos.style.transform = `scale(${(0.9 + 0.1 * (1 - Math.pow(1 - k, 3))).toFixed(4)})`;
    }
    if (linea) {
      const r = linea.getBoundingClientRect(), k = Math.min(1, Math.max(0, (H * 0.62 - r.top) / r.height));
      linea.style.setProperty('--llena', k.toFixed(3));
      pasos.forEach(li => li.classList.toggle('encendido', li.getBoundingClientRect().top < H * 0.62));
    }
  };
  addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(poner); } }, { passive: true });
  addEventListener('resize', poner); poner();
}

/* títulos de sección "acuñados": al entrar se destapan de izquierda a derecha y se asientan, como un sello al presionar */
function acunarTitulos() {
  /* solo dos momentos acuñados (proyectos y contacto): si todos los títulos hacen lo mismo, ninguno destaca */
  const titulos = $$('#t-proy, #t-con');
  titulos.forEach(t => t.classList.add('acunable'));
  if (!('IntersectionObserver' in window)) { titulos.forEach(t => t.classList.add('acunado')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('acunado'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  titulos.forEach(t => io.observe(t));
}

/* en táctiles, tocar una tecnología la enciende (y apaga la anterior) */
function tocarTecs() {
  let prev = null;
  $$('.tec').forEach(t => t.addEventListener('click', () => { prev?.classList.remove('encendida'); if (prev !== t) { t.classList.add('encendida'); prev = t; } else prev = null; }));
}

/* índices para que las cosas entren una tras otra */
function escalonar() {
  $$('.stack span').forEach((e, i) => e.style.setProperty('--n', i));
}

/* firma del pie: se destapa una sola vez, cuando aparece en pantalla */
function grabarFirma() {
  const f = $('.pie-firma'); if (!f) return;
  if (!('IntersectionObserver' in window)) return f.classList.add('grabada');
  /* se observa el pie y no la firma: mientras la firma está recortada del todo, el navegador no la cuenta como visible */
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { f.classList.add('grabada'); io.disconnect(); } }, { rootMargin: '0px 0px -25% 0px' });
  io.observe(f.closest('.pie') || f);
}

export function iniciarMovimiento() {
  avance(); escalonar(); tocarTecs();
  if (!quieto) alBajar(); else $$('.linea li').forEach(li => li.classList.add('encendido'));
  if (quieto) return;
  partirTitulares(); contar(); acunarTitulos(); grabarFirma();
  /* el titular pasa de su barrido inicial a la luz que sigue al scroll */
  const h1 = $('.inicio h1');
  h1?.addEventListener('animationend', e => { if (e.animationName === 'barrido-titulo' && !h1.classList.contains('luz-scroll')) { h1.classList.add('luz-scroll'); dispatchEvent(new Event('scroll')); } });
  /* (sin botones magnéticos, tarjetas que se inclinan ni luz que persigue al cursor: adornos sin propósito) */
}
