/* Interruptor de paleta en la cabecera: Ámbar (oro) ↔ Medianoche (plata y azul).
   Cambia data-paleta en <html>, lo recuerda en este navegador y avisa a la medalla 3D para que cambie el metal y las luces.
   ?paleta=plata también funciona. */
export const PALETAS = [
  { id: 'ambar', nombre: 'Ámbar', fondo: '#0b0a09' },
  { id: 'plata', nombre: 'Medianoche', fondo: '#070a12' },
];

export function ponerPaleta(id, guardar = true) {
  const p = PALETAS.find(x => x.id === id) || PALETAS[0], H = document.documentElement;
  if (p.id === 'ambar') H.removeAttribute('data-paleta'); else H.dataset.paleta = p.id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', p.fondo);
  /* el ícono de la pestaña también cambia: perro de oro o de plata */
  const plata = p.id === 'plata';
  document.querySelector('link[rel="icon"][type="image/svg+xml"]')?.setAttribute('href', plata ? '/favicon-plata.svg' : '/favicon.svg');
  document.querySelector('link[rel="icon"][type="image/png"]')?.setAttribute('href', plata ? '/favicon-plata-96.png' : '/favicon-96.png');
  if (guardar) try { localStorage.setItem('paleta', p.id); } catch { }
  const b = document.getElementById('paletaB');
  if (b) { b.setAttribute('aria-checked', p.id === 'plata'); b.setAttribute('aria-label', `Colores: ${p.nombre}. Cambiar a ${p.id === 'plata' ? 'Ámbar' : 'Medianoche'}`); }
  dispatchEvent(new Event('paleta'));
}

export function iniciarPaleta() {
  const b = document.getElementById('paletaB'); if (!b) return;
  b.addEventListener('click', () => ponerPaleta(document.documentElement.dataset.paleta === 'plata' ? 'ambar' : 'plata'));
  ponerPaleta(document.documentElement.dataset.paleta || 'ambar', false);
}
