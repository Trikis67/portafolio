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
  const marcar = () => cab.classList.toggle('solida', scrollY > 24);
  marcar(); addEventListener('scroll', marcar, { passive: true });
  const links = $$('.menu a'), por = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      const a = por.get(e.target.id); if (!a) return;
      if (e.isIntersecting) { links.forEach(l => l.classList.remove('activa')); a.classList.add('activa'); }
    }), { rootMargin: '-45% 0px -50% 0px' });
    por.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }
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
  /* solo las listas entran escalonadas (proyectos, servicios, pasos, stack); títulos y párrafos ya están ahí */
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
    window.open('https://wa.me/50234405335?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  });
}

export function iniciarUI() {
  cabecera(); hora(); aparecer(); cotizador();
  $$('[data-copiar]').forEach(botonCopiar);
}
