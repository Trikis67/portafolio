/* Transición entre secciones: en el borde de arriba de cada sección, una línea fina plateada que ondula
   apenas con el scroll. Al llegar a la sección, un destello de luz la recorre de izquierda a derecha
   (y vuelve a pasar de vez en cuando mientras se ve). De la línea cuelgan unos chorros de mercurio que se
   estiran hacia la sección según cuánto has bajado. Solo se dibujan las que se ven. */
const NS = 'http://www.w3.org/2000/svg';
const ANCHO = 1200, ALTO = 40, PASOS = 60, LARGO = 1000, DESTELLO = 140, DURA = 1.6, CADA = 9;

export function iniciarMercurio() {
  const secciones = [...document.querySelectorAll('main .seccion, body > .seccion, .seccion')];
  if (!secciones.length) return;
  const quieto = document.documentElement.classList.contains('quieto') || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const lineas = secciones.map((sec, i) => {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'mercurio');
    svg.setAttribute('viewBox', `0 0 ${ANCHO} ${ALTO}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    const id = 'lf' + i;
    svg.innerHTML =
      `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="${ANCHO}" y1="0" y2="0">` +
      `<stop offset="0" stop-color="#bcc1b6" stop-opacity="0"/><stop offset=".12" stop-color="#bcc1b6" stop-opacity=".45"/>` +
      `<stop offset=".88" stop-color="#bcc1b6" stop-opacity=".45"/><stop offset="1" stop-color="#bcc1b6" stop-opacity="0"/></linearGradient></defs>` +
      `<path class="lf-base" fill="none" stroke="url(#${id})" stroke-width="1" vector-effect="non-scaling-stroke"/>` +
      `<path class="lf-brillo" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke" pathLength="${LARGO}" stroke-dasharray="${DESTELLO} ${LARGO * 2}" stroke-dashoffset="${DESTELLO}" style="opacity:0;filter:drop-shadow(0 0 3px rgb(255 255 255 / .8))"/>`;
    sec.prepend(svg);
    /* chorros: tallo que se estira (scaleY) y gota en la punta (translateY) */
    const chorro = document.createElement('div'); chorro.className = 'chorreo'; chorro.setAttribute('aria-hidden', 'true');
    const gotas = [0, 1, 2, 3, 4].map(j => {
      const g = document.createElement('i'), w = 5 + ((i * 7 + j * 5) % 5);
      g.style.left = (8 + j * 19 + ((i * 13 + j * 29) % 9)) + '%'; g.style.setProperty('--w', w + 'px');
      g.innerHTML = '<b class="ch-tallo"></b><b class="ch-bola"></b>'; chorro.append(g);
      return { tallo: g.firstChild, bola: g.lastChild, largo: 60 + ((i * 31 + j * 47) % 110), fase: j * 1.3 + i };
    });
    sec.prepend(chorro);
    return { svg, sec, gotas, base: svg.querySelector('.lf-base'), brillo: svg.querySelector('.lf-brillo'), fase: i * 1.7, ver: false, tBrillo: -99 };
  });

  /* la forma: una onda suave que se mueve un poco con el scroll */
  const forma = (o, t) => {
    let d = '';
    for (let k = 0; k <= PASOS; k++) {
      const u = k / PASOS, x = u * ANCHO;
      const y = ALTO / 2 + Math.sin(u * 5.4 + t * 0.8 + o.fase) * 6 + Math.sin(u * 13 + t * 1.3) * 1.5;
      d += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    o.base.setAttribute('d', d); o.brillo.setAttribute('d', d);
  };
  /* los chorros crecen mientras la sección sube por la pantalla */
  const chorrear = (o, s) => {
    const top = o.sec.getBoundingClientRect().top, p = Math.max(0, Math.min(1, (innerHeight - top) / (innerHeight * 0.85)));
    o.gotas.forEach(g => { const l = g.largo * p * (0.85 + 0.15 * Math.sin(s * 1.4 + g.fase));
      g.tallo.style.transform = 'scaleY(' + (l / 100).toFixed(3) + ')'; g.bola.style.transform = 'translateY(' + l.toFixed(1) + 'px)'; });
  };
  /* el destello: un tramo brillante que viaja por la línea */
  const destello = (o, s) => {
    const k = (s - o.tBrillo) / DURA;
    if (k < 0 || k > 1) { o.brillo.style.opacity = 0; return; }
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    o.brillo.style.opacity = Math.sin(k * Math.PI).toFixed(3);
    o.brillo.setAttribute('stroke-dashoffset', (DESTELLO - e * (LARGO + DESTELLO)).toFixed(1));
  };

  lineas.forEach(o => forma(o, 0));
  if (quieto) { lineas.forEach(o => o.gotas.forEach(g => { g.tallo.style.transform = 'scaleY(' + (g.largo * 0.006).toFixed(3) + ')'; g.bola.style.transform = 'translateY(' + (g.largo * 0.6).toFixed(1) + 'px)'; })); return; }
  const t0 = performance.now(), ahora = () => (performance.now() - t0) / 1000;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      const o = lineas.find(q => q.svg === e.target); if (!o) return;
      if (e.isIntersecting && !o.ver) o.tBrillo = ahora() + 0.15;
      o.ver = e.isIntersecting;
    }), { rootMargin: '0px 0px -15% 0px' });
    lineas.forEach(o => io.observe(o.svg));
  } else lineas.forEach(o => { o.ver = true; });

  const paso = () => {
    requestAnimationFrame(paso);
    const s = ahora(), t = s * 0.5 + scrollY * 0.003;
    lineas.forEach(o => {
      if (!o.ver) return;
      if (s - o.tBrillo > CADA) o.tBrillo = s;
      forma(o, t); destello(o, s); chorrear(o, s);
    });
  };
  requestAnimationFrame(paso);
}
