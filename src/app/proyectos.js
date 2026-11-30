/* Proyectos: carrusel en celular (flechas, contador "n / total") y aviso al taller 3D de qué proyecto se está viendo,
   para que la cámara enfoque su objeto sobre la mesa. En computadora la lista es vertical y no hace falta nada de esto. */
const carril = document.getElementById('proyCarril');
if (carril) {
  const items = [...carril.children], n = document.getElementById('proyN'), botones = [...document.querySelectorAll('.proy-b')];
  const reducido = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let act = 0;
  const marcar = i => {
    act = i;
    if (n) n.textContent = `${i + 1} / ${items.length}`;
    botones.forEach(b => { b.disabled = (+b.dataset.d < 0 && i === 0) || (+b.dataset.d > 0 && i === items.length - 1); });
    window.__proyActivo = items[i];
    dispatchEvent(new CustomEvent('proyecto', { detail: items[i] }));
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) marcar(items.indexOf(e.target)); }), { root: carril, threshold: .6 });
    items.forEach(i => io.observe(i));
  }
  const ir = d => {
    const i = Math.max(0, Math.min(items.length - 1, act + d)), el = items[i];
    carril.scrollTo({ left: el.offsetLeft - carril.offsetLeft - (carril.clientWidth - el.clientWidth) / 2, behavior: reducido ? 'auto' : 'smooth' });
  };
  botones.forEach(b => b.addEventListener('click', () => ir(+b.dataset.d)));
  /* al abrir la nota completa en celular, el recorte se centra */
  carril.addEventListener('toggle', e => { if (e.target.open && matchMedia('(max-width:760px)').matches) ir(items.indexOf(e.target.closest('.prj')) - act); }, true);
  marcar(0);
}
