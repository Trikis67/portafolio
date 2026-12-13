/* Cortina de mercurio: en el borde de arriba de cada sección, una ola de cromo líquido.
   La ola se mueve con el scroll, los reflejos se deslizan y tiembla más cuando bajas rápido
   (como mercurio que se asienta). Solo se dibujan las que se ven. */
const NS = 'http://www.w3.org/2000/svg';
const ANCHO = 1200, ALTO = 90, PASOS = 48;

export function iniciarMercurio() {
  const secciones = [...document.querySelectorAll('main .seccion, body > .seccion, .seccion')];
  if (!secciones.length) return;
  const quieto = document.documentElement.classList.contains('quieto') || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const olas = secciones.map((sec, i) => {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'mercurio');
    svg.setAttribute('viewBox', `0 0 ${ANCHO} ${ALTO}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    const id = 'hg' + i;
    svg.innerHTML =
      `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="${ANCHO}" y1="0" y2="0">` +
      `<stop offset="0" stop-color="#3a3a38"/><stop offset=".18" stop-color="#e9e8e4"/><stop offset=".3" stop-color="#6e6d69"/>` +
      `<stop offset=".5" stop-color="#f6f5f2"/><stop offset=".62" stop-color="#4a4a48"/><stop offset=".8" stop-color="#d4d3ce"/><stop offset="1" stop-color="#2e2e2d"/></linearGradient>` +
      `<linearGradient id="${id}v" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>` +
      `<path class="hg-cuerpo" fill="url(#${id})"/><path class="hg-luz" fill="url(#${id}v)"/><path class="hg-filo" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`;
    sec.prepend(svg);
    return { svg, sec, grad: svg.querySelector('linearGradient'), cuerpo: svg.querySelector('.hg-cuerpo'), luz: svg.querySelector('.hg-luz'), filo: svg.querySelector('.hg-filo'), fase: i * 1.7, ver: false };
  });

  /* la forma: una ola de mercurio de grosor variable (arriba el filo, abajo un vientre que gotea) */
  const forma = (o, t, temblor) => {
    let arriba = '', abajo = '', filo = '';
    const pts = [];
    for (let k = 0; k <= PASOS; k++) {
      const x = (k / PASOS) * ANCHO, u = k / PASOS;
      const y = 26 + Math.sin(u * 6.2 + t * 0.9 + o.fase) * (8 + temblor * 10) + Math.sin(u * 15 + t * 1.7) * (2 + temblor * 4);
      const grosor = 10 + Math.max(0, Math.sin(u * 9.3 - t * 0.6 + o.fase)) * 16 + temblor * 6;
      pts.push([x, y, grosor]);
    }
    pts.forEach(([x, y], k) => { arriba += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); });
    filo = arriba;
    for (let k = pts.length - 1; k >= 0; k--) { const [x, y, g] = pts[k]; abajo += 'L' + x.toFixed(1) + ' ' + (y + g).toFixed(1); }
    o.cuerpo.setAttribute('d', arriba + abajo + 'Z');
    let luz = '';
    pts.forEach(([x, y, g], k) => { luz += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); });
    for (let k = pts.length - 1; k >= 0; k--) { const [x, y, g] = pts[k]; luz += 'L' + x.toFixed(1) + ' ' + (y + g * 0.45).toFixed(1); }
    o.luz.setAttribute('d', luz + 'Z');
    o.filo.setAttribute('d', filo);
    /* los reflejos se deslizan con el scroll */
    const corre = ((scrollY * 0.6 + o.fase * 200) % ANCHO);
    o.grad.setAttribute('x1', (-corre).toFixed(0)); o.grad.setAttribute('x2', (ANCHO * 1.6 - corre).toFixed(0));
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { const o = olas.find(q => q.svg === e.target); if (o) o.ver = e.isIntersecting; }), { rootMargin: '80px 0px' });
    olas.forEach(o => io.observe(o.svg));
  } else olas.forEach(o => { o.ver = true; });

  if (quieto) { olas.forEach(o => forma(o, 0, 0)); return; }
  let ultimoY = scrollY, temblor = 0, t0 = performance.now();
  const paso = ahora => {
    requestAnimationFrame(paso);
    const v = Math.abs(scrollY - ultimoY); ultimoY = scrollY;
    temblor += (Math.min(1, v / 60) - temblor) * 0.08;
    const t = (ahora - t0) / 1000 * 0.6 + scrollY * 0.004;
    olas.forEach(o => { if (o.ver) forma(o, t, temblor); });
  };
  olas.forEach(o => forma(o, 0, 0));
  requestAnimationFrame(paso);
}
