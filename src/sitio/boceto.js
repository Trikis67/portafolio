/* "Del boceto al resultado" (Proyectos): el boceto a lápiz encima de la captura terminada; un deslizador
   (input range, accesible con teclado) recorta el boceto. Las pestañas cambian de proyecto. */
export function iniciarBoceto() {
  const caja = document.getElementById('boceto'); if (!caja) return;
  const marco = caja.querySelector('.bc-marco'), rango = caja.querySelector('.bc-rango');
  const poner = v => marco.style.setProperty('--x', v + '%');
  rango.addEventListener('input', () => poner(rango.value));
  caja.querySelectorAll('.bc-tabs button').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.bc;
    caja.querySelectorAll('.bc-tabs button').forEach(o => o.setAttribute('aria-selected', o === b));
    marco.querySelectorAll('[data-bc]').forEach(el => { el.hidden = el.dataset.bc !== id; });
    marco.dataset.bc = id;
  }));
  /* la primera vez que se ve, la barra hace un pequeño vaivén para mostrar que se puede arrastrar */
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return; io.disconnect();
    const t0 = performance.now();
    const paso = ahora => { const k = Math.min(1, (ahora - t0) / 1400); if (rango.matches(':active')) return;
      const v = 50 + Math.sin(k * Math.PI * 2) * 18 * (1 - k); poner(v.toFixed(1)); rango.value = v; if (k < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  }, { threshold: 0.6 });
  io.observe(marco);
}
