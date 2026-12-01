/* Carga el taller 3D solo cuando conviene: en equipos LITE no se descarga Three.js (salvo con ?full),
   igual que antes. Si algo falla, la página queda con el fondo CSS. */
export function cargarTaller() {
  const H = document.documentElement;
  if (!document.getElementById('bg') || window.BOLSILLO || (window.LITE && !/[?&]full/.test(location.search))) { H.classList.remove('bb'); return; }   /* la edición de bolsillo no carga el 3D */
  import('./taller.js').catch(err => { console.error('Taller 3D:', err); H.classList.remove('bb', 'has3d'); });
}
