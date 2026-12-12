/* Gabriel en caricatura (tinta, años 30) aparece de cuerpo entero desde abajo al entrar a cada sección,
   haciendo algo distinto (saludar, programar, tomar café, escuchar música), dice algo corto y se va.
   Es una copia del dibujo del banner con accesorios. Una vez por sección y por visita;
   tocarlo lo esconde; con "reducir movimiento" no aparece. */
const T = '#0a0a0a', P = '#ecebe7';
const ESCENAS = {
  inicio: ['saluda', '¡Hola! Soy Gabriel.'],
  proyectos: ['programa', 'Estos los hice yo. Ábrelos.'],
  servicios: ['cafe', 'Cuéntame qué necesitas.'],
  'sobre-mi': ['musica', 'Así trabajo: con música.'],
  stack: ['programa', 'Mis herramientas de cada día.'],
  contacto: ['saluda', '¿Hablamos? Respondo el mismo día.'],
};

/* accesorios, en las coordenadas del dibujo (viewBox 0 0 200 340) */
const TAZA = `<g class="ms-taza"><path d="M146 206h22v24a6 6 0 0 1-6 6h-10a6 6 0 0 1-6-6z" fill="${P}" stroke="${T}" stroke-width="3.5"/>
  <path d="M168 212h4a6 6 0 0 1 0 12h-4" fill="none" stroke="${T}" stroke-width="3.5"/>
  <path class="ms-vapor" d="M154 200c-4-6 4-8 0-14s4-8 0-14M162 200c-4-6 4-8 0-14" fill="none" stroke="${P}" stroke-width="2.5" stroke-linecap="round"/></g>`;
const LAPTOP = `<g class="ms-laptop"><rect x="46" y="194" width="108" height="56" rx="5" fill="${P}" stroke="${T}" stroke-width="4"/>
  <rect x="54" y="201" width="92" height="42" rx="2" fill="${T}"/>
  <g stroke-linecap="round" stroke-width="3"><path class="ms-codigo c1" d="M60 210h22" stroke="${P}"/><path class="ms-codigo c2" d="M66 218h34" stroke="${P}" opacity=".7"/>
  <path class="ms-codigo c3" d="M66 226h18" stroke="${P}"/><path class="ms-codigo c4" d="M60 234h40" stroke="${P}" opacity=".7"/></g>
  <rect class="ms-cursor" x="104" y="231" width="6" height="6" fill="${P}"/></g>`;
const AUDIFONOS = `<g class="ms-audifonos"><path d="M40 100c-8-70 128-70 120 0" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round"/>
  <rect x="30" y="86" width="20" height="36" rx="10" fill="${T}" stroke="${P}" stroke-width="3"/><rect x="150" y="86" width="20" height="36" rx="10" fill="${T}" stroke="${P}" stroke-width="3"/></g>`;

export function iniciarMascota() {
  const H = document.documentElement;
  if (H.classList.contains('quieto') || !('IntersectionObserver' in window)) return;
  const original = document.querySelector('.persona'); if (!original) return;

  const caja = document.createElement('div'); caja.className = 'mascota'; caja.setAttribute('aria-hidden', 'true');
  const svg = original.cloneNode(true); svg.setAttribute('class', 'ms-figura');
  svg.querySelector('.pt-notas')?.classList.add('ms-notas');
  svg.querySelector('.b2')?.insertAdjacentHTML('beforeend', TAZA);
  svg.querySelector('.pt-todo')?.insertAdjacentHTML('beforeend', LAPTOP);
  svg.querySelector('.pt-cabeza')?.insertAdjacentHTML('beforeend', AUDIFONOS);
  caja.innerHTML = '<p class="ms-globo"></p>'; caja.append(svg);
  document.body.append(caja);
  const globo = caja.querySelector('.ms-globo');

  const vistas = new Set(); let reloj = 0;
  const esconder = () => { caja.classList.remove('fuera'); clearTimeout(reloj); };
  const aparecer = id => {
    if (vistas.has(id) || !ESCENAS[id]) return;
    if (id === 'inicio' || (id === 'contacto' && innerWidth < 900)) return;   /* taparía los botones */
    vistas.add(id);
    const [accion, frase] = ESCENAS[id];
    caja.dataset.accion = accion; globo.textContent = frase;
    caja.classList.remove('fuera'); void caja.offsetWidth; caja.classList.add('fuera');
    window.SONIDO?.tocar('asoma');
    clearTimeout(reloj); reloj = setTimeout(esconder, 5200);
  };
  caja.addEventListener('pointerdown', esconder);
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && aparecer(e.target.id)), { rootMargin: '-40% 0px -45% 0px' });
  const observar = () => Object.keys(ESCENAS).forEach(id => { const s = document.getElementById(id); if (s) io.observe(s); });
  /* con la intro en pantalla espera a que termine */
  if (H.classList.contains('con-intro')) setTimeout(observar, 2600); else observar();
}
