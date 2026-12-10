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

export function iniciarGuilloche() {
  /* como enlace blob: (corto), no como texto dentro de la variable CSS */
  const url = s => `url("${URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' }))}")`;
  const H = document.documentElement.style;
  H.setProperty('--roseta', url(roseta()));
  H.setProperty('--roseta-fina', url(roseta({ anillos: 22, ondas: 26, amp: 9, r0: 70, r1: 390, paso: 0.4, puntos: 500, grosor: 0.6 })));
  document.documentElement.classList.add('con-grabado');
}
