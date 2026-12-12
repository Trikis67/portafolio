/* Texto que se ilumina palabra por palabra mientras bajas: empieza tenue y cada palabra se enciende cuando
   el párrafo cruza la pantalla. El texto sigue completo para lectores de pantalla (solo se envuelven palabras).
   Con "reducir movimiento" el texto se ve normal desde el principio. */
export function revelar(el, scroller = window) {
  if (!el || el.dataset.revela || document.documentElement.classList.contains('quieto')) return;
  el.dataset.revela = 1; el.classList.add('revela');
  const pals = [];
  const envolver = nodo => [...nodo.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(p => {
        if (!p) return; if (/^\s+$/.test(p)) { f.append(p); return; }
        const s = document.createElement('span'); s.className = 'rv'; s.textContent = p; pals.push(s); f.append(s);
      });
      n.replaceWith(f);
    } else if (n.nodeType === 1) envolver(n);
  });
  envolver(el);
  const N = pals.length; let hecho = -1, pend = false, visible = false;
  const medir = () => {
    pend = false;
    const r = el.getBoundingClientRect(), vh = innerHeight;
    /* 0 cuando la parte de arriba entra por el 85 % de la pantalla, 1 cuando el final llega al 45 % */
    const k = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.4)));
    const n = Math.round(k * N);
    if (n === hecho) return;
    for (let i = Math.min(n, hecho < 0 ? 0 : hecho); i < Math.max(n, hecho); i++) pals[i].classList.toggle('on', i < n);
    if (hecho < 0) for (let i = 0; i < n; i++) pals[i].classList.add('on');
    hecho = n;
  };
  const alMover = () => { if (visible && !pend) { pend = true; requestAnimationFrame(medir); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) alMover(); }).observe(el);
  scroller.addEventListener('scroll', alMover, { passive: true });
}
