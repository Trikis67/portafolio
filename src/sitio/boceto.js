/* Proyectos: "Del boceto al resultado" e "Ideas en mi cuaderno".
   - Cada proyecto tiene un boceto a lápiz (SVG dibujado aquí) que se compara con la captura terminada:
     un deslizador (input range, accesible con teclado) recorta el boceto.
   - Las ideas son proyectos que todavía no existen (están marcados así): su lado "resultado" invita a cotizar.
   - Elegir un proyecto (pestaña, botón "Boceto" de cada tarjeta o una idea) cambia boceto y resultado a la vez. */

/* ---------- lápiz: ayudas para dibujar ---------- */
let semilla = 3;
const rnd = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
const L = (x1, y1, x2, y2, w = 1.4) => `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${y1 + (rnd() - 0.5) * 2.5} ${x2} ${y2}" stroke-width="${w}"/>`;
/* renglones de texto garabateado */
const T = (x, y, w, n = 1, gap = 12, g = 2.2) => [...Array(n)].map((_, i) => {
  const ww = i === n - 1 && n > 1 ? w * 0.7 : w;
  return `<path d="M${x} ${y + i * gap}c${ww * 0.2} -2 ${ww * 0.35} 2 ${ww * 0.5} 0s${ww * 0.3} 2 ${ww * 0.5} 0" stroke-width="${g}"/>`;
}).join('');
const R = (x, y, w, h, r = 3, c = '') => `<rect${c ? ` class="${c}"` : ''} x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const C = (x, y, r, c = '') => `<circle${c ? ` class="${c}"` : ''} cx="${x}" cy="${y}" r="${r}"/>`;
/* nota en rojo con flecha: texto en (x,y), flecha de (ax,ay) a (bx,by) */
const N = (x, y, t, ax, ay, bx, by) => {
  const ang = Math.atan2(by - ay, bx - ax), p = a => `${(bx - 8 * Math.cos(ang + a)).toFixed(1)} ${(by - 8 * Math.sin(ang + a)).toFixed(1)}`;
  return `<text x="${x}" y="${y}">${t}</text><path class="fl" d="M${ax} ${ay}Q${(ax + bx) / 2 + 10} ${(ay + by) / 2 - 14} ${bx} ${by}"/><path class="fl" d="M${p(0.5)}L${bx} ${by}L${p(-0.5)}"/>`;
};
const hoja = (titulo, lapiz, notas) => `<svg class="bc-svg" viewBox="0 0 800 500" role="img" aria-label="${titulo}"><rect class="pp" width="800" height="500"/>` +
  `<g class="cuad">${[...Array(16)].map((_, i) => `<path d="M0 ${i * 32 + 10}H800"/>`).join('')}</g><g class="lp">${lapiz}</g><g class="bc-nota">${notas}</g></svg>`;
const ondas = (x, y, w, n, alto) => `<path d="M${x} ${y}${[...Array(n)].map((_, i) => `L${x + (i + 0.5) * w / n} ${y - alto * (0.3 + rnd() * 0.7)}L${x + (i + 1) * w / n} ${y}`).join('')}" stroke-width="1.2"/>`;

/* ---------- bocetos ---------- */
const BOCETOS = {
  radar: () => hoja('Boceto a lápiz de la portada de Triki Radar',
    C(130, 21, 6) + T(142, 21, 60, 1, 0, 2) + R(632, 12, 38, 18) + L(0, 44, 800, 44, 0.8) +
    T(125, 100, 220, 1, 0, 7) + T(125, 140, 265, 1, 0, 7) + T(125, 178, 250, 1, 0, 7) + T(125, 214, 260, 3, 14, 1.6) +
    R(125, 270, 90, 26, 13, 'relleno') + T(220, 283, 90, 1, 0, 1.2) +
    C(553, 188, 32) + C(553, 188, 56) + C(553, 188, 80) + '<path class="relleno2" d="M553 188L630 150A80 80 0 0 1 632 190Z"/>' + C(550, 165, 4, 'relleno') + C(598, 220, 4, 'relleno') + C(495, 168, 3) +
    R(413, 222, 150, 95, 6) + T(423, 236, 40, 1, 0, 1) + T(423, 252, 120, 2, 11, 2) + T(423, 300, 50, 1, 0, 1.6) + R(503, 292, 50, 14, 7) +
    L(0, 345, 800, 345, 0.9) + T(125, 392, 270, 2, 22, 4) + T(125, 452, 110, 1, 0, 2) + T(130, 470, 240, 2, 11, 1.2) + T(415, 452, 100, 1, 0, 2) + T(420, 470, 240, 2, 11, 1.2),
    N(395, 68, 'titular grande, con serif', 390, 76, 330, 92) + N(660, 92, 'radar que gira', 660, 100, 620, 130) + N(60, 330, 'un solo botón oscuro', 90, 320, 130, 298) + N(585, 345, '¿% de encaje?', 600, 333, 560, 305)),

  olor: () => hoja('Boceto a lápiz del catálogo de la tienda Olorosos',
    R(0, 0, 800, 18, 0, 'relleno') + L(0, 50, 800, 50, 0.8) + T(94, 34, 24, 1, 0, 1.4) + T(130, 34, 26, 1, 0, 1.2) + T(170, 34, 22, 1, 0, 1.2) + T(370, 34, 60, 1, 0, 3.5) + C(606, 34, 5) + R(626, 28, 10, 12, 2) + C(699, 34, 5) +
    T(94, 75, 60, 1, 0, 1.2) + T(94, 132, 115, 1, 0, 10) + L(94, 162, 706, 162, 0.8) +
    [129, 225, 317, 408, 471, 560].map((x, i) => R(x, 170, [90, 88, 86, 58, 82, 86][i], 22, 2)).join('') + L(94, 198, 706, 198, 0.8) +
    [94, 250, 406, 562].map(x => R(x, 233, 145, 181, 2) + `<path d="M${x + 60} 262h24v22h-24z M${x + 52} 284h40v100h-40z" stroke-width="1.5"/>` + T(x + 35, 438, 75, 1, 0, 2.5) + T(x + 40, 452, 65, 1, 0, 1.2) + R(x + 44, 463, 58, 19, 9, 'relleno')).join(''),
    N(500, 86, 'aviso: se pide por WhatsApp', 560, 74, 590, 22) + N(240, 128, 'título enorme, fino', 238, 120, 215, 130) + N(560, 222, 'filtros: marca, aroma, precio', 575, 210, 600, 196) + N(14, 320, 'fondo crema en las fotos', 50, 330, 96, 350)),

  optimizador: () => hoja('Boceto a lápiz del monitor del Optimizador',
    R(0, 0, 145, 500, 0) + C(26, 25, 11) + T(44, 22, 70, 1, 0, 3) + [92, 115, 138, 160, 183, 205, 249, 271, 314, 337, 359, 381].map(y => C(22, y, 4) + T(34, y, 70, 1, 0, 1.4)).join('') + R(8, 82, 128, 22, 4, 'relleno2') +
    R(14, 460, 58, 18, 4) + R(76, 460, 58, 18, 4) + T(160, 25, 90, 1, 0, 5) + T(160, 45, 140, 1, 0, 1.2) +
    [62, 104, 146, 188, 230].map((y, i) => R(160, y, 175, 36, 4, i ? '' : 'relleno2') + T(168, y + 12, 40, 1, 0, 2) + ondas(272, y + 28, 54, 7, 14)).join('') +
    R(345, 62, 435, 262, 6) + T(355, 78, 120, 1, 0, 3) + R(355, 95, 415, 140, 2) + ondas(357, 225, 410, 16, 80) +
    [355, 397, 465, 513, 577].map(x => T(x, 250, 30, 1, 0, 1) + T(x, 266, 34, 1, 0, 4)).join('') + [...Array(12)].map((_, i) => R(355 + i * 20, 281, 14, 30, 2, i % 3 ? '' : 'relleno2')).join('') +
    T(160, 340, 70, 1, 0, 3) + R(632, 330, 150, 20, 4) + R(160, 355, 620, 140, 4) + [377, 400, 423, 446, 469].map(y => L(160, y, 780, y, 0.7) + T(168, y + 12, 50, 1, 0, 1.2)).join('') + R(414, 355, 150, 140, 0, 'relleno2'),
    N(170, 480, 'menú fijo con secciones', 120, 470, 100, 430) + N(560, 352, 'gráfica grande de la CPU', 600, 340, 640, 240) + N(392, 52, 'tarjetas con mini gráfica', 390, 46, 330, 70) + N(600, 490, 'la columna que ordeno resalta', 600, 478, 530, 470)),

  tkplay: () => hoja('Boceto a lápiz del reproductor TK Play',
    `<path d="M18 38l7 7 7-7" stroke-width="1.5"/>` + R(164, 40, 210, 210, 6) + `<path d="M190 200l40-60 35 40 25-30 55 50" stroke-width="1.2"/>` + C(320, 85, 14) +
    T(215, 270, 110, 1, 0, 6) + T(220, 292, 100, 1, 0, 1.4) + ondas(95, 330, 350, 40, 18) + L(120, 362, 415, 362, 1) +
    C(170, 400, 8) + C(216, 400, 8) + C(270, 400, 24, 'relleno') + C(321, 400, 8) +
    R(533, 40, 236, 380, 10) + R(588, 50, 88, 18, 9, 'relleno2') + T(550, 58, 22, 1, 0, 1.2) +
    [84, 120, 157, 193, 229, 266, 302, 338, 374].map(y => R(546, y, 24, 24, 3) + T(580, y + 6, 70, 1, 0, 1.8) + T(580, y + 18, 50, 1, 0, 1) + T(740, y + 12, 14, 1, 0, 1)).join('') + R(540, 76, 216, 32, 4, 'relleno2') +
    L(0, 442, 800, 442, 0.8) + R(12, 454, 34, 34, 3) + T(58, 465, 50, 1, 0, 2) + R(58, 474, 70, 12, 6) + C(400, 466, 12) + C(368, 466, 5) + C(432, 466, 5) + L(276, 486, 525, 486, 1) + L(690, 471, 760, 471, 2),
    N(400, 120, 'los colores salen de la carátula', 420, 128, 380, 160) + N(300, 445, 'ondas del sonido', 330, 435, 300, 340) + N(600, 455, 'letra / a continuación', 620, 442, 640, 425) + N(20, 250, 'botón grande para pausar', 80, 262, 245, 395)),

  agenda: () => hoja('Boceto a lápiz de la conversación del bot de citas',
    [45, 305, 560].map((x, k) => R(x, 30, 190, 440, 14) + R(x, 30, 190, 48, 14, 'relleno2') + C(x + 33, 54, 13) + T(x + 55, 48, 60, 1, 0, 2) + T(x + 55, 62, 70, 1, 0, 1) +
      R(x + 10, 438, 130, 22, 11) + C(x + 162, 449, 12, 'relleno') +
      (k === 0 ? R(x + 175, 108, 50, 26, 4) + R(x + 8, 145, 175, 145, 5) + T(x + 16, 160, 140, 7, 13, 1.3) + R(x + 175, 298, 50, 26, 4) + R(x + 8, 333, 175, 85, 5) + T(x + 16, 350, 140, 4, 13, 1.3)
        : k === 1 ? R(x + 170, 86, 50, 26, 4) + R(x + 8, 120, 175, 120, 5) + T(x + 16, 135, 140, 7, 13, 1.3) + R(x + 170, 250, 50, 26, 4) + R(x + 8, 280, 175, 105, 5) + T(x + 16, 296, 140, 7, 12, 1.3) + R(x + 170, 395, 50, 26, 4)
          : R(x + 8, 78, 150, 62, 5) + T(x + 16, 92, 120, 3, 13, 1.3) + R(x + 145, 148, 50, 22, 4) + R(x + 8, 178, 150, 112, 5) + T(x + 16, 192, 120, 7, 13, 1.3) + R(x + 145, 296, 50, 22, 4) + R(x + 8, 326, 150, 104, 5) + T(x + 16, 340, 120, 6, 13, 1.3))).join(''),
    N(250, 20, 'el cliente responde con números', 300, 22, 265, 110) + N(20, 492, 'menú corto: 4 opciones', 110, 482, 120, 300) + N(520, 492, 'resumen antes de confirmar', 600, 482, 640, 300)),

  /* ideas: proyectos que todavía no existen */
  menu: () => hoja('Boceto a lápiz de un menú digital para restaurantes (idea)',
    R(70, 30, 220, 440, 18) + C(180, 70, 22) + T(135, 110, 90, 1, 0, 4) + [140, 230].map(y => R(88, y, 184, 80, 6) + R(96, y + 8, 64, 64, 4) + T(170, y + 18, 80, 2, 12, 1.6) + T(170, y + 52, 40, 1, 0, 3) + C(255, y + 60, 9)).join('') +
    R(88, 410, 184, 40, 20, 'relleno') +
    R(360, 60, 380, 380, 8) + T(380, 90, 160, 1, 0, 5) + [130, 190, 250, 310].map(y => R(380, y, 50, 46, 4) + T(445, y + 14, 150, 1, 0, 2) + T(445, y + 32, 90, 1, 0, 1.2) + R(650, y + 10, 70, 24, 12)).join('') + R(380, 380, 340, 40, 20, 'relleno2'),
    N(300, 20, 'se abre con un QR en la mesa', 300, 24, 250, 50) + N(560, 470, 'el pedido sale armado por WhatsApp', 600, 458, 560, 425) + N(20, 492, 'precio grande, foto chica', 100, 480, 130, 290)),

  precios: () => hoja('Boceto a lápiz de un radar de precios para tiendas (idea)',
    T(60, 50, 200, 1, 0, 6) + T(60, 76, 300, 1, 0, 1.4) + R(560, 34, 180, 30, 15, 'relleno') +
    [60, 290, 520].map(x => R(x, 110, 210, 90, 8) + T(x + 14, 132, 70, 1, 0, 1.4) + T(x + 14, 160, 90, 1, 0, 7) + T(x + 14, 186, 120, 1, 0, 1.2)).join('') +
    R(60, 220, 680, 250, 8) + `<path d="M80 420L180 380L280 400L380 330L480 350L580 280L700 300" stroke-width="2"/><path d="M80 440L180 420L280 430L380 390L480 395L580 370L700 360" stroke-width="1.2" stroke-dasharray="6 6"/>` +
    C(580, 280, 6, 'relleno') + R(600, 236, 120, 40, 6) + T(610, 252, 90, 2, 12, 1.2),
    N(300, 104, 'mis precios contra la competencia', 360, 96, 420, 112) + N(20, 492, 'la IA avisa cuando alguien baja el precio', 140, 482, 200, 430) + N(560, 214, 'alerta', 600, 216, 640, 236)),

  ventas: () => hoja('Boceto a lápiz de un panel de ventas con IA (idea)',
    R(0, 0, 160, 500, 0) + [60, 90, 120, 150, 180].map(y => T(24, y, 100, 1, 0, 1.6)).join('') +
    [190, 390, 590].map(x => R(x, 30, 180, 80, 8) + T(x + 14, 52, 60, 1, 0, 1.2) + T(x + 14, 84, 100, 1, 0, 8)).join('') +
    R(190, 130, 380, 220, 8) + [...Array(9)].map((_, i) => `<path d="M${210 + i * 38} 330v-${(40 + ((i * 37) % 140)).toFixed(0)}h24v${(40 + ((i * 37) % 140)).toFixed(0)}" stroke-width="1.3"/>`).join('') +
    R(590, 130, 180, 340, 8) + R(600, 150, 150, 50, 10) + T(610, 168, 120, 2, 12, 1.2) + R(620, 214, 140, 60, 10, 'relleno2') + T(630, 232, 110, 3, 12, 1.2) + R(600, 430, 160, 28, 14) +
    R(190, 370, 380, 100, 8) + [392, 418, 444].map(y => T(205, y, 330, 1, 0, 1.3)).join(''),
    N(250, 492, 'productos que más se venden', 300, 480, 300, 450) + N(390, 125, 'ventas del mes', 380, 118, 330, 140) + N(600, 492, 'pregúntale a tus ventas', 650, 482, 680, 460)),
};

/* ---------- datos ---------- */
const PROYECTOS = [
  { id: 'radar', nombre: 'Triki Radar', img: 'radar', alt: 'Resultado: portada terminada de Triki Radar' },
  { id: 'olor', nombre: 'Olorosos', img: 'perfumes', alt: 'Resultado: catálogo terminado de la tienda Olorosos' },
  { id: 'optimizador', nombre: 'Optimizador', img: 'optimizador', alt: 'Resultado: monitor terminado del Optimizador' },
  { id: 'tkplay', nombre: 'Tk Play', img: 'tkplay', alt: 'Resultado: reproductor terminado de Tk Play' },
  { id: 'agenda', nombre: 'Agenda de citas', img: 'agenda', alt: 'Resultado: conversación terminada del bot de citas' },
];
const IDEAS = [
  { id: 'menu', nombre: 'Menú digital con pedido por WhatsApp', base: 'Como la tienda Olorosos', l: 'Un menú que se abre con un QR en la mesa; el cliente arma su pedido y llega listo a la cocina por WhatsApp.' },
  { id: 'precios', nombre: 'Radar de precios para tiendas', base: 'Como Triki Radar', l: 'Vigila los precios de la competencia todos los días y la IA te avisa cuando alguien baja un producto.' },
  { id: 'ventas', nombre: 'Panel de ventas con IA', base: 'Como el Optimizador', l: 'Un panel con lo que más vendes y un chat al que le preguntas por tus ventas en palabras normales.' },
];

export function iniciarBoceto() {
  const caja = document.getElementById('boceto'); if (!caja) return;
  const marco = caja.querySelector('.bc-marco'), rango = caja.querySelector('.bc-rango'), img = caja.querySelector('.bc-res');
  const boc = caja.querySelector('.bc-boc'), vacio = caja.querySelector('.bc-vacio'), tabs = caja.querySelector('.bc-tabs');
  const poner = v => marco.style.setProperty('--x', v + '%');
  rango.addEventListener('input', () => poner(rango.value));

  /* pestañas: los proyectos y, después de una raya, las ideas */
  const todos = [...PROYECTOS, ...IDEAS.map(i => ({ ...i, idea: true }))];
  tabs.innerHTML = todos.map((p, i) => (p.idea && !todos[i - 1].idea ? '<span class="bc-raya" aria-hidden="true">Ideas</span>' : '') +
    `<button type="button" role="tab" aria-selected="false" data-bc="${p.id}"${p.idea ? ' class="es-idea"' : ''}>${p.nombre.replace(' con pedido por WhatsApp', '').replace(' para tiendas', '')}</button>`).join('');
  const hechos = {};
  const elegir = id => {
    const p = todos.find(q => q.id === id); if (!p) return;
    tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.bc === id));
    if (!hechos[id]) { semilla = id.length * 7 + 3; hechos[id] = BOCETOS[id](); }
    boc.innerHTML = hechos[id];
    if (p.idea) { img.hidden = true; vacio.hidden = false; }
    else { img.hidden = false; vacio.hidden = true; img.src = `media/proyectos/${p.img}-1600.webp`; img.alt = p.alt; }
    marco.dataset.bc = id;
  };
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) elegir(b.dataset.bc); });
  elegir('radar');
  const ir = id => { elegir(id); caja.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); };

  /* botón "Boceto" en cada tarjeta de proyecto (mismo orden que en la página) */
  document.querySelectorAll('#proyectos article.proy .proy-a').forEach((a, i) => {
    const p = PROYECTOS[i]; if (!p) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'boton chico borde bc-ver'; b.textContent = 'Boceto ↔ resultado';
    b.addEventListener('click', () => ir(p.id)); a.append(b);
  });

  /* ideas en el cuaderno: tarjetas con el boceto en miniatura */
  const lista = document.querySelector('#ideas .ideas-lista');
  if (lista) {
    lista.innerHTML = IDEAS.map(p => { semilla = p.id.length * 7 + 3; return `<li class="idea"><button type="button" class="idea-media" data-bc="${p.id}" aria-label="Ver el boceto de ${p.nombre}">${BOCETOS[p.id]()}</button>` +
      `<p class="idea-k"><span class="idea-sello">Idea · aún no existe</span> ${p.base}</p><h4>${p.nombre}</h4><p class="idea-l">${p.l}</p>` +
      `<div class="idea-a"><button type="button" class="boton chico borde" data-bc="${p.id}">Ver boceto</button><a class="boton chico" href="#cotizar">Lo quiero</a></div></li>`; }).join('');
    lista.addEventListener('click', e => { const b = e.target.closest('[data-bc]'); if (b) ir(b.dataset.bc); });
  }

  /* la primera vez que se ve, la barra hace un pequeño vaivén para mostrar que se puede arrastrar */
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return; io.disconnect();
    const t0 = performance.now();
    const paso = ahora => { const k = Math.min(1, (ahora - t0) / 1400);
      const v = 50 + Math.sin(k * Math.PI * 2) * 18 * (1 - k); poner(v.toFixed(1)); rango.value = v; if (k < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  }, { threshold: 0.6 });
  io.observe(marco);
}
