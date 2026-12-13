/* Puntero con etiqueta: al pasar sobre algo importante aparece una pastilla junto al cursor que dice qué pasa
   si haces clic ("Ver proyecto", "Copiar", "Gírala"...). Sigue al cursor con un poco de retraso (resorte).
   Solo con mouse (no en pantallas táctiles) y nunca con "reducir movimiento". El cursor normal se queda:
   la pastilla es un extra, no lo reemplaza. */
const REGLAS = [
  ['.proy-media', 'Ver proyecto'],
  ['.ca-sig', 'Siguiente'],
  ['.ca-x', 'Cerrar'],
  ['#escena', 'Arrástrala'],
  ['.con-correo a', 'Copiar correo'],
  
  ['a[href="/Gabriel-Solis-CV.pdf"]:not([download])', 'Abrir CV'],
  ['a[href^="https://github.com"]', 'GitHub ↗'],
  ['a[href^="https://wa.me"]', 'WhatsApp ↗'],
  ['#escultura', 'Gíralo'],
];

export function iniciarPuntero() {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches || document.documentElement.classList.contains('quieto')) return;
  const p = document.createElement('div'); p.className = 'puntero'; p.setAttribute('aria-hidden', 'true');
  p.innerHTML = '<span></span>'; document.body.append(p);
  const txt = p.firstChild;
  let x = -100, y = -100, px = x, py = y, vivo = false, actual = null;
  const sel = REGLAS.map(r => r[0]).join(',');
  addEventListener('pointermove', e => {
    x = e.clientX; y = e.clientY;
    const el = e.target.closest?.(sel);
    if (el !== actual) {
      actual = el;
      const regla = el && REGLAS.find(([s]) => el.matches(s));
      if (regla) { if (txt.textContent !== regla[1]) txt.textContent = regla[1]; p.classList.add('ve'); }
      else p.classList.remove('ve');
    }
    if (!vivo) { vivo = true; px = x; py = y; requestAnimationFrame(mover); }
  }, { passive: true });
  document.addEventListener('pointerleave', () => { actual = null; p.classList.remove('ve'); });
  /* el cursor es una gota de mercurio: la cabeza va justo donde está el mouse (sin retraso) y detrás le sigue
     una cola que se estira con la velocidad. Sobre lo que se puede tocar la cabeza se vuelve un aro de cromo
     y al hacer clic se aplasta. El cursor del sistema se esconde (salvo al escribir en un campo). */
  const H = document.documentElement; H.classList.add('cursor-propio');
  const cola = document.createElement('div'); cola.className = 'cursor-cola'; cola.setAttribute('aria-hidden', 'true');
  const g = document.createElement('div'); g.className = 'cursor-gota'; g.setAttribute('aria-hidden', 'true');
  document.body.append(cola, g);
  let cx = -100, cy = -100, cvx = 0, cvy = 0, gVivo = false;
  const tocable = 'a,button,label,select,summary,[role=button],.proy-media,#escultura,#escena,.bc-rango';
  const despertar = () => { if (!gVivo) { gVivo = true; requestAnimationFrame(gota); } };
  addEventListener('pointermove', e => {
    if (cx < -50) { cx = e.clientX; cy = e.clientY; }
    g.style.translate = e.clientX + 'px ' + e.clientY + 'px';
    const t = e.target.closest?.(tocable); g.classList.toggle('sobre', !!t); cola.classList.toggle('sobre', !!t);
    g.classList.toggle('escribe', !!e.target.closest?.('input:not([type=radio]):not([type=checkbox]):not([type=range]),textarea'));
    despertar();
  }, { passive: true });
  addEventListener('pointerdown', () => g.classList.add('aprieta')); addEventListener('pointerup', () => g.classList.remove('aprieta'));
  document.addEventListener('pointerleave', () => { g.classList.add('fuera'); cola.classList.add('fuera'); });
  document.addEventListener('pointerenter', () => { g.classList.remove('fuera'); cola.classList.remove('fuera'); });
  const gota = () => {
    /* la cola: resorte hacia la cabeza, se estira en la dirección del movimiento */
    cvx = (cvx + (x - cx) * 0.2) * 0.6; cvy = (cvy + (y - cy) * 0.2) * 0.6; cx += cvx; cy += cvy;
    const dx = x - cx, dy = y - cy, largo = Math.min(Math.hypot(dx, dy), 60), ang = Math.atan2(dy, dx);
    cola.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0) rotate(' + ang.toFixed(3) + 'rad) scale(' + (1 + largo / 9).toFixed(3) + ',' + Math.max(0.45, 1 - largo / 80).toFixed(3) + ')';
    cola.style.opacity = Math.min(1, largo / 6).toFixed(2);
    if (Math.abs(cvx) + Math.abs(cvy) + Math.abs(dx) + Math.abs(dy) > 0.2) requestAnimationFrame(gota); else { gVivo = false; cola.style.opacity = 0; }
  };
  const mover = () => {
    px += (x - px) * 0.22; py += (y - py) * 0.22;
    p.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0)`;
    if (Math.abs(x - px) + Math.abs(y - py) > 0.3 || p.classList.contains('ve')) requestAnimationFrame(mover); else vivo = false;
  };
}

/* El correo grande: cada letra en su propia caja para que suban en ola al pasar el mouse;
   al hacer clic se copia (y se avisa) en vez de abrir el programa de correo. */
export function iniciarCorreo(copiar) {
  const a = document.querySelector('.con-correo a'); if (!a) return;
  const correo = a.textContent.trim();
  a.setAttribute('aria-label', correo); a.classList.add('correo-ola');
  a.innerHTML = [...correo].map((c, i) => `<span aria-hidden="true" style="--i:${i}">${c}</span>`).join('');
  a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey) return;
    e.preventDefault(); copiar?.(correo);
    a.classList.remove('copiado'); void a.offsetWidth; a.classList.add('copiado');
  });
}
