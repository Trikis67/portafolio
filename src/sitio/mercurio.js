/* Transición entre secciones, estilo cómic: arriba de cada sección una franja de trama de puntos de imprenta
   con un corte de tinta en diagonal, y una cartela de narrador escrita a mano ("Mientras tanto, en…").
   La trama baja y la cartela cae cuando la sección entra en pantalla, una sola vez. */
const CARTELAS = {
  servicios: 'Mientras tanto, en Servicios…',
  proyectos: 'Capítulo 2: lo que he construido',
  'sobre-mi': 'Mientras tanto, en Sobre mí…',
  stack: 'Capítulo 4: mis herramientas',
  contacto: 'Y para terminar… Contacto',
};

export function iniciarMercurio() {
  const secciones = [...document.querySelectorAll('.seccion')];
  if (!secciones.length) return;
  const quieto = document.documentElement.classList.contains('quieto') || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cortes = secciones.map((sec, i) => {
    const corte = document.createElement('div');
    corte.className = 'corte' + (i % 2 ? ' corte-izq' : '');
    corte.setAttribute('aria-hidden', 'true');
    corte.innerHTML = '<i class="corte-trama"></i><svg class="corte-tinta" viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 10 L100 4" pathLength="100" vector-effect="non-scaling-stroke"/></svg>' +
      (CARTELAS[sec.id] ? `<p class="cartela">${CARTELAS[sec.id]}</p>` : '');
    sec.prepend(corte);
    return corte;
  });
  if (quieto || !('IntersectionObserver' in window)) { cortes.forEach(c => c.classList.add('visto')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('visto'); io.unobserve(e.target);
  }), { rootMargin: '0px 0px -20% 0px' });
  cortes.forEach(c => io.observe(c));
}
