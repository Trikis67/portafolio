/* Intro de la primera visita. Un contador grande de carga (0 a 100 con una línea fina que avanza): mientras
   llega el 3D cuenta sobre negro; cuando la escena del estudio (ciudad.js) está lista, el fondo se aclara y el
   contador termina de llegar a 100 mientras la gota cae. Después la cámara se acerca hasta atravesar la gota.
   La clase html.con-intro la pone el script del <head> solo la primera vez por visita. */
import { iniciarCiudad, revelar } from './ciudad.js';

/* contador: sube despacio hasta 40 mientras carga; con la escena lista llega a 100 en lo que dura la caída */
function contador() {
  const caja = document.querySelector('.carga'); if (!caja) return { fin: () => {} };
  const num = caja.querySelector('b'), linea = caja.querySelector('.carga-linea i');
  let v = 0, desde = 0, t1 = 0, dura = 0, vivo = true;
  const pinta = () => { num.textContent = Math.round(v); linea.style.transform = 'scaleX(' + (v / 100).toFixed(3) + ')'; };
  const paso = ahora => {
    if (!vivo) return;
    if (!t1) v += (40 - v) * 0.03;
    else { const k = Math.min(1, (ahora - t1) / dura); v = desde + (100 - desde) * k;
      if (k >= 1) { pinta(); vivo = false; caja.classList.add('fuera'); setTimeout(() => caja.remove(), 800); return; } }
    pinta(); requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
  return { fin: (seg = 0.4) => { if (t1) return; desde = v; dura = seg * 1000; t1 = performance.now(); caja.classList.add('clara'); } };
}

export function iniciarIntro() {
  const H = document.documentElement;
  if (!H.classList.contains('con-intro')) { document.querySelector('.carga')?.remove(); return false; }
  const c = contador();
  iniciarCiudad(seg => c.fin(seg)).catch(() => { c.fin(); revelar(); });
  setTimeout(revelar, 9000);   /* por si el 3D no llega: la página nunca se queda escondida */
  return true;
}
