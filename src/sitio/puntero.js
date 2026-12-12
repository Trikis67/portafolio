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
  
  ['.suena.sonando .casete', 'Siguiente canción'],
  ['.casete', 'Reproducir'],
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
