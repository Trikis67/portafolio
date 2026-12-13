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
  /* gota de mercurio que sigue al cursor con un poco de retraso: se estira en la dirección en que te mueves
     (más rápido, más larga), crece sobre lo que se puede tocar y se aplasta al hacer clic */
  const g = document.createElement('div'); g.className = 'cursor-gota'; g.setAttribute('aria-hidden', 'true'); document.body.append(g);
  let gx = -100, gy = -100, gvx = 0, gvy = 0, gVivo = false, sobre = false, aprieta = false;
  const tocable = 'a,button,label,input,select,textarea,summary,[role=button],.proy-media,#escultura,#escena';
  addEventListener('pointermove', e => { sobre = !!e.target.closest?.(tocable); if (!gVivo) { gVivo = true; if (gx < -50) { gx = x; gy = y; } requestAnimationFrame(gota); } }, { passive: true });
  addEventListener('pointerdown', () => { aprieta = true; }); addEventListener('pointerup', () => { aprieta = false; });
  document.addEventListener('pointerleave', () => g.classList.add('fuera')); document.addEventListener('pointerenter', () => g.classList.remove('fuera'));
  const gota = () => {
    /* resorte: acelera hacia el cursor y frena con rozamiento */
    gvx = (gvx + (x - gx) * 0.16) * 0.62; gvy = (gvy + (y - gy) * 0.16) * 0.62; gx += gvx; gy += gvy;
    const v = Math.min(Math.hypot(gvx, gvy) / 22, 0.9), ang = Math.atan2(gvy, gvx);
    const base = sobre ? 2.1 : 1, k = aprieta ? 0.75 : 1;
    g.style.transform = 'translate3d(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px,0) rotate(' + ang.toFixed(3) + 'rad) scale(' + (base * k * (1 + v)).toFixed(3) + ',' + (base * k * (1 - v * 0.45)).toFixed(3) + ')';
    if (Math.abs(gvx) + Math.abs(gvy) + Math.abs(x - gx) + Math.abs(y - gy) > 0.2) requestAnimationFrame(gota); else gVivo = false;
  };
  addEventListener('pointerdown', () => { if (!gVivo) { gVivo = true; requestAnimationFrame(gota); } });
  addEventListener('pointerup', () => { if (!gVivo) { gVivo = true; requestAnimationFrame(gota); } });
  addEventListener('pointerover', e => { const t = !!e.target.closest?.(tocable); if (t !== sobre) { sobre = t; if (!gVivo) { gVivo = true; requestAnimationFrame(gota); } } }, { passive: true });
  addEventListener('pointerdown', () => p.classList.add('pulsa')); addEventListener('pointerup', () => p.classList.remove('pulsa'));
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
