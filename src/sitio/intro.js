/* Intro de la primera visita: pasa dentro del fondo de la página (ciudad.js). La gota 3D cae al charco
   de mercurio, se queda en el suelo y el contenido sube encima: la escena no se corta ni desaparece.
   La clase html.con-intro la pone el script del <head> solo la primera vez por visita. */
import { iniciarCiudad, revelar } from './ciudad.js';

export function iniciarIntro() {
  const H = document.documentElement;
  document.querySelector('.intro')?.remove();
  if (!H.classList.contains('con-intro')) return false;
  iniciarCiudad().catch(() => revelar());
  setTimeout(revelar, 6000);   /* por si el 3D no llega: la página nunca se queda escondida */
  return true;
}
