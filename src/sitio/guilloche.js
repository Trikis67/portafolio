/* Grabado tipo billete (guilloché): rosetas de líneas onduladas que se cruzan, dibujadas con matemáticas
   (cada anillo es un círculo cuyo radio ondula con una onda que se va desfasando). Se genera una sola vez
   como SVG y se usa como máscara en CSS, así toma el color de la paleta: detrás de la medalla, en las
   esquinas de las secciones y detrás del contacto. */
function roseta({ anillos = 18, ondas = 18, amp = 14, r0 = 120, r1 = 380, paso = 0.55, puntos = 400, grosor = 0.8 } = {}) {
  const c = 400; let d = '';
  for (const signo of [1, -1]) {
    for (let j = 0; j < anillos; j++) {
      const r = r0 + (r1 - r0) * j / (anillos - 1), fase = j * paso * signo;
      let p = '';
      for (let i = 0; i <= puntos; i++) {
        const t = i / puntos * Math.PI * 2, rr = r + amp * Math.sin(ondas * t + fase) * (0.6 + 0.4 * Math.cos(3 * t));
        p += (i ? 'L' : 'M') + (c + rr * Math.cos(t)).toFixed(1) + ' ' + (c + rr * Math.sin(t)).toFixed(1);
      }
      d += p + 'Z';
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><path d="${d}" fill="none" stroke="#000" stroke-width="${grosor}"/></svg>`;
}

/* La misma roseta, pero dibujada UNA vez en un canvas y guardada como imagen PNG.
   Como máscara, un SVG de miles de líneas se vuelve a rasterizar al girar con el scroll (cuadros de hasta 78 ms en celular);
   una imagen se mueve como capa de la tarjeta de video sin redibujarse. */
function rosetaImagen({ anillos = 18, ondas = 18, amp = 14, r0 = 120, r1 = 380, paso = 0.55, puntos = 400, grosor = 0.8 } = {}, lado = 1400) {
  const cv = document.createElement('canvas'); cv.width = cv.height = lado;
  const g = cv.getContext('2d'), k = lado / 800, c = 400;
  g.strokeStyle = '#000'; g.lineWidth = grosor * k; g.beginPath();
  for (const signo of [1, -1]) for (let j = 0; j < anillos; j++) {
    const r = r0 + (r1 - r0) * j / (anillos - 1), fase = j * paso * signo;
    for (let i = 0; i <= puntos; i++) {
      const t = i / puntos * Math.PI * 2, rr = r + amp * Math.sin(ondas * t + fase) * (0.6 + 0.4 * Math.cos(3 * t));
      g[i ? 'lineTo' : 'moveTo']((c + rr * Math.cos(t)) * k, (c + rr * Math.sin(t)) * k);
    }
    g.closePath();
  }
  g.stroke();
  return new Promise(ok => cv.toBlob(b => ok(`url("${URL.createObjectURL(b)}")`), 'image/png'));
}

/* banda de billete: varias ondas senoidales desfasadas que se entrelazan a lo largo de una tira */
function banda({ ancho = 1200, alto = 40, lineas = 9, ondas = 14, puntos = 600 } = {}) {
  let d = '';
  for (let j = 0; j < lineas; j++) {
    const fase = j / lineas * Math.PI * 2, amp = alto * 0.42;
    let p = '';
    for (let i = 0; i <= puntos; i++) {
      const x = i / puntos * ancho, t = i / puntos * Math.PI * 2 * ondas;
      const y = alto / 2 + amp * Math.sin(t + fase) * (0.7 + 0.3 * Math.cos(t / 3 + fase));
      p += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    d += p;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#000" stroke-width="0.8" vector-effect="non-scaling-stroke"/></svg>`;
}

/* transición entre secciones: una banda grabada entre cada una (se traza al llegar) y una luz que se enciende arriba de la sección */
function transiciones() {
  const secciones = [...document.querySelectorAll('main > .seccion')];
  secciones.forEach(s => { const b = document.createElement('div'); b.className = 'banda'; b.setAttribute('aria-hidden', 'true'); s.before(b); });
  /* rosetas de fondo como elementos propios: el scroll gira cada una directamente (sin recalcular toda la sección) */
  ['proyectos', 'servicios', 'sobre-mi', 'stack', 'contacto'].forEach(id => {
    const s = document.getElementById(id); if (!s) return;
    const r = document.createElement('div'); r.className = 'roseta-fondo' + (id === 'contacto' ? ' centro' : ''); r.setAttribute('aria-hidden', 'true'); s.prepend(r);
  });
  if (!('IntersectionObserver' in window)) { document.querySelectorAll('.banda,.seccion').forEach(e => e.classList.add('en-vista')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('en-vista'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -15% 0px' });
  document.querySelectorAll('.banda,main > .seccion').forEach(e => io.observe(e));
}

export function iniciarGuilloche() {
  /* como enlace blob: (corto), no como texto dentro de la variable CSS */
  const url = s => `url("${URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' }))}")`;
  const H = document.documentElement.style;
  /* rosetas como imagen (más liviano de mover); en celulares, imágenes más chicas */
  const lado = (window.TOUCH || window.LITE) ? 1000 : 1500;
  rosetaImagen({}, lado).then(u => H.setProperty('--roseta', u));
  rosetaImagen({ anillos: 22, ondas: 26, amp: 9, r0: 70, r1: 390, paso: 0.4, puntos: 500, grosor: 0.6 }, lado).then(u => H.setProperty('--roseta-fina', u));
  H.setProperty('--banda', url(banda()));
  transiciones();
  document.documentElement.classList.add('con-grabado');
}
