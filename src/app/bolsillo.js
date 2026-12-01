/* Edición de bolsillo (prototipo, se activa con ?bolsillo): la versión para celular sin el 3D en vivo.
   - Tira de secciones fija arriba, como el índice de un periódico, con el capítulo actual marcado.
   - Cada capítulo abre con una "lámina": el objeto del taller renderizado (a color en el taller; en los demás mundos se
     tiñe con su paleta, como un grabado a dos tintas). */
if (window.BOLSILLO) {
  const CAPS = [['hero', '01', 'Portada'], ['projects', '02', 'Proyectos'], ['servicios', '03', 'Servicios'], ['about', '04', 'Sobre mí'],
    ['experiencia', '05', 'Trayectoria'], ['tarjeta', '06', 'Extras'], ['contact', '07', 'Contacto']];
  const nav = document.createElement('nav');
  nav.className = 'bol-ix'; nav.setAttribute('aria-label', 'Secciones');
  nav.innerHTML = CAPS.map(([id, n, t]) => `<a href="#${id}" data-cap="${id}"><b>${n}</b>${t}</a>`).join('');
  (document.querySelector('header') || document.body.firstElementChild).after(nav);

  CAPS.forEach(([id, n, t]) => {
    const s = document.getElementById(id); if (!s) return;
    const f = document.createElement('figure');
    f.className = 'lamina';
    f.innerHTML = `<img src="media/laminas/${id}.webp" width="800" height="800" loading="${id === 'hero' ? 'eager' : 'lazy'}" decoding="async" alt=""><figcaption>Lámina ${n} — ${t}</figcaption>`;
    (s.querySelector('.wrap') || s).prepend(f);
  });

  const links = [...nav.querySelectorAll('a')];
  const marcar = c => links.forEach(a => {
    const on = a.dataset.cap === c; a.classList.toggle('on', on);
    if (on) nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.clientWidth / 2, behavior: 'smooth' });
  });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) marcar(e.target.dataset.cap || e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('section[data-cap]').forEach(s => io.observe(s));
  marcar('hero');
}
