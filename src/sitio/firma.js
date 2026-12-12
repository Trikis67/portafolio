// Firma gigante del pie y título de contacto: letras que suben al entrar y un brillo de cromo que sigue al puntero
export function iniciarFirma() {
  const f = document.querySelector('.pie-firma');
  const quieto = document.documentElement.classList.contains('quieto');
  if (f && !f.dataset.listo) {
    f.dataset.listo = '1';
    const txt = f.textContent;
    f.textContent = '';
    [...txt].forEach((c, i) => {
      const s = document.createElement('span');
      s.className = 'fl';
      s.textContent = c === ' ' ? ' ' : c;
      // retrasos que se acortan: la ola arranca rápida y se asienta
      s.style.setProperty('--d', `${Math.round(Math.sqrt(i) * 70)}ms`);
      f.appendChild(s);
    });
    if (matchMedia('(hover:hover) and (pointer:fine)').matches && !quieto) {
      let raf = 0, x = 50;
      f.addEventListener('pointermove', e => {
        const r = f.getBoundingClientRect();
        x = ((e.clientX - r.left) / r.width) * 100;
        if (!raf) raf = requestAnimationFrame(() => { raf = 0; f.style.setProperty('--x', x.toFixed(1) + '%'); });
      });
    }
  }
  const obs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('dentro'); obs.unobserve(e.target); }
  }), { threshold: 0.35 });
  document.querySelectorAll('.pie-firma, .con-titulo').forEach(el => obs.observe(el));
}

// banner de Gorillaz: --k va de 0 (entrando) a 1 (centrado); la tinta se retira y la imagen se asienta
export function iniciarBanner() {
  const b = document.querySelector('.suena');
  if (!b || document.documentElement.classList.contains('quieto')) return;
  let raf = 0;
  const poner = () => {
    raf = 0;
    const r = b.getBoundingClientRect(), vh = innerHeight;
    if (r.bottom < -50 || r.top > vh + 50) return;
    const k = Math.min(1, Math.max(0, (vh - r.top) / (vh * .75)));
    b.style.setProperty('--k', (1 - Math.pow(1 - k, 3)).toFixed(3));
  };
  b.style.setProperty('--k', 0);
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(poner); }, { passive: true });
  poner();
}
