/* Piezas pequeñas de la página: cabecera, menú del celular, hora de Guatemala, aparecer al bajar, avisos, copiar y cotizador. */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* aviso flotante corto ("Correo copiado") */
let tAviso = 0;
export function avisar(texto) {
  const a = $('#aviso'); if (!a) return;
  a.textContent = texto; a.classList.add('on');
  clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('on'), 2200);
}

export async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); avisar('Correo copiado ✔'); return true; }
  catch { avisar('No se pudo copiar: ' + texto); return false; }
}

/* el botón confirma en su propio lugar: "Copiar" → "Copiado ✓" un momento (mismo ancho, sin empujar nada) */
function botonCopiar(b) {
  const original = b.textContent; let t = 0;
  b.addEventListener('click', async () => {
    if (!(await copiar(b.dataset.copiar))) return;
    b.classList.add('copiado'); b.textContent = 'Copiado ✓';
    clearTimeout(t); t = setTimeout(() => { b.classList.remove('copiado'); b.textContent = original; }, 1600);
  });
}

/* cabecera: se vuelve sólida al bajar y marca la sección en pantalla */
function cabecera() {
  const cab = $('#cab'); if (!cab) return;
  /* se vuelve sólida al bajar; se esconde mientras bajas y vuelve en cuanto subes un poco */
  let ultY = scrollY, sube = 0;
  const marcar = () => {
    const y = scrollY, d = y - ultY; ultY = y;
    cab.classList.toggle('solida', y > 24);
    if (d > 0) sube = 0; else sube -= d;
    const oculta = y > 400 && d > 0 && !document.querySelector('.menu-m:not([hidden])');
    if (oculta) cab.classList.add('escondida'); else if (sube > 8 || y < 400) cab.classList.remove('escondida');
  };
  marcar(); addEventListener('scroll', marcar, { passive: true });
  cab.addEventListener('focusin', () => cab.classList.remove('escondida'));
  /* hora en vivo de Guatemala, para que sepan si es buena hora para escribir */
  const hora = cab.querySelector('.cab-hora b');
  if (hora) {
    const f = new Intl.DateTimeFormat('es-GT', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'America/Guatemala' });
    const poner = () => { hora.textContent = f.format(new Date()); };
    poner(); setInterval(poner, 1000);
  }
  const links = $$('.menu a'), por = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      const a = por.get(e.target.id); if (!a) return;
      if (e.isIntersecting) { links.forEach(l => l.classList.remove('activa')); a.classList.add('activa'); moverInd(a); }
    }), { rootMargin: '-45% 0px -50% 0px' });
    por.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
    /* en la portada ninguna sección está activa: la pastilla se apaga */
    const ini = $('#inicio'); if (ini) new IntersectionObserver(([e]) => { if (e.isIntersecting) { links.forEach(l => l.classList.remove('activa')); moverInd(null); } }, { rootMargin: '-45% 0px -50% 0px' }).observe(ini);
  }
  /* pastilla del menú: una sola pieza que se desliza hasta la sección activa (no aparece y desaparece en cada enlace) */
  function moverInd(a) {
    const ind = $('.menu-ind'); if (!ind) return;
    if (!a) { ind.classList.remove('on'); return; }
    ind.style.width = a.offsetWidth + 'px'; ind.style.transform = `translateX(${a.offsetLeft}px)`;
    ind.classList.add('on');
  }
  addEventListener('resize', () => moverInd($('.menu a.activa')));
  /* menú del celular */
  const b = $('#menuB'), m = $('#menuM'); if (!b || !m) return;
  const abrir = si => { b.setAttribute('aria-expanded', si); m.hidden = !si; b.setAttribute('aria-label', si ? 'Cerrar el menú' : 'Abrir el menú'); };
  b.addEventListener('click', () => abrir(m.hidden));
  m.addEventListener('click', e => { if (e.target.closest('a')) abrir(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !m.hidden) { abrir(false); b.focus(); } });
}

/* hora de Guatemala en la cabecera */
function hora() {
  const h = $('#hora'); if (!h) return;
  const f = new Intl.DateTimeFormat('es-GT', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Guatemala' });
  const poner = () => { h.textContent = 'Guatemala ' + f.format(new Date()); };
  poner(); setInterval(poner, 30000);
}

/* los bloques marcados .aparece suben y se hacen visibles al entrar en pantalla */
function aparecer() {
  $$('.inicio .aparece').forEach((e, i) => e.style.setProperty('--i', i));
  /* solo las listas entran escalonadas (proyectos y stack); títulos y párrafos ya están ahí */
  $$('.proy,.tec-grupo').forEach(e => e.classList.add('aparece'));
  $$('.proy').forEach((e, i) => e.style.setProperty('--n', i));
  if (quieto || !('IntersectionObserver' in window)) { $$('.aparece').forEach(e => e.classList.add('dentro')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('dentro'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.aparece').forEach(e => io.observe(e));
  /* al imprimir, nada se queda invisible esperando al observador */
  addEventListener('beforeprint', () => $$('.aparece,.acunable').forEach(e => e.classList.add('dentro', 'acunado')));
}

/* cotizador: arma el mensaje y abre WhatsApp (no envía nada solo) */
function cotizador() {
  const f = $('#cotizar'); if (!f) return;
  f.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(f), extras = d.getAll('extra'), nombre = (d.get('nombre') || '').toString().trim();
    const msg = [`Hola Gabriel${nombre ? ', soy ' + nombre : ''}. Vi tu portafolio y quiero cotizar:`,
      `• Proyecto: ${d.get('tipo')}`, `• Extras: ${extras.length ? extras.join(', ') : 'ninguno por ahora'}`, `• Para: ${d.get('plazo')}`].join('\n');
    /* dos caminos con el mismo mensaje: WhatsApp (principal) o correo */
    if (e.submitter?.value === 'correo') location.href = 'mailto:gabrielsolis8002@icloud.com?subject=' + encodeURIComponent('Cotización desde tu portafolio') + '&body=' + encodeURIComponent(msg);
    else window.open('https://wa.me/50234405335?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  });
}

export function iniciarUI() {
  cabecera(); hora(); aparecer(); cotizador();
  $$('[data-copiar]').forEach(botonCopiar);
}

/* banner "Ahora suena": un casete. Las ruedas giran con el scroll, se inclina hacia el mouse
   y al tocarlo se rebobina (el sonido lo pone sonido.js). Solo se calcula mientras se ve. */
{
  const s = document.querySelector('.suena'), cs = s?.querySelector('.casete');
  if (cs) {
    const ruedas = [...cs.querySelectorAll('.gr-rueda')], cuerpo = cs.querySelector('.gr-cuerpo');
    cs.addEventListener('click', () => { cs.classList.remove('rebobina'); void cs.offsetWidth; cs.classList.add('rebobina'); });
    cs.addEventListener('animationend', e => { if (e.target === ruedas[1]) cs.classList.remove('rebobina'); });
    if ('IntersectionObserver' in window && !document.documentElement.classList.contains('quieto')) {
      let vis = false, pend = false;
      const mover = () => { pend = false; const g = (innerHeight - s.getBoundingClientRect().top) * 0.9;
        ruedas[0].style.rotate = g.toFixed(1) + 'deg'; ruedas[1].style.rotate = (g * 1.6).toFixed(1) + 'deg'; };
      new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) mover(); }).observe(s);
      addEventListener('scroll', () => { if (vis && !pend) { pend = true; requestAnimationFrame(mover); } }, { passive: true });
      /* inclinación hacia el mouse, solo con mouse de verdad */
      if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
        let rx = 0, ry = 0, tx = 0, ty = 0, raf = 0;
        const paso = () => { rx += (tx - rx) * 0.12; ry += (ty - ry) * 0.12;
          cuerpo.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
          raf = Math.abs(tx - rx) + Math.abs(ty - ry) > 0.02 ? requestAnimationFrame(paso) : 0; };
        s.addEventListener('pointermove', e => { const r = cs.getBoundingClientRect();
          ty = ((e.clientX - r.left) / r.width - 0.5) * 16; tx = -((e.clientY - r.top) / r.height - 0.5) * 12; if (!raf) raf = requestAnimationFrame(paso); });
        s.addEventListener('pointerleave', () => { tx = ty = 0; if (!raf) raf = requestAnimationFrame(paso); });
      }
    }
  }
}

/* easter egg del casete: mientras suena la canción, el banner cambia de estado */
{
  /* cada canción, un baile distinto al azar (nunca el mismo dos veces seguidas) */
  const BAILES = ['lado', 'salta', 'gira', 'brazos', 'robot'];
  let ultimo = '';
  addEventListener('cancion', e => {
    const s = document.querySelector('.suena'); if (!s) return;
    s.classList.toggle('sonando', e.detail);
    if (e.detail) { const op = BAILES.filter(b => b !== ultimo); ultimo = op[Math.floor(Math.random() * op.length)]; s.dataset.baile = ultimo; }
    else delete s.dataset.baile;
  });
}
