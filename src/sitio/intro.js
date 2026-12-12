/* Intro de la primera visita: una gota de cromo (la misma gota 3D de la portada, mismo shader) cae con
   gravedad en un tiempo fijo, choca con el piso y revienta: la salpicadura de metal se abre desde ahí
   y deja ver la página, mientras las gotitas vuelan encima. El porcentaje sigue a la caída.
   La caída no espera a nada que cargue (antes se quedaba trabada esperando a la gota de la portada):
   si la gota 3D no llegó a tiempo, cae la gota dibujada con CSS. La gota de la portada se prepara
   después del choque (evento 'intro-choque') para no frenar la animación.
   La clase html.con-intro la pone el script del <head> solo la primera vez por visita. */
const ESPERA = 900, CAIDA = 1600;   /* ms: lo que espera arriba a la gota 3D, y lo que tarda en caer */

export function iniciarIntro() {
  const H = document.documentElement, caja = document.querySelector('.intro');
  if (!H.classList.contains('con-intro') || !caja) { caja?.remove(); return false; }
  const num = caja.querySelector('b'), gotaCss = caja.querySelector('.intro-gota');
  let fin = false, g3 = null, inicio = 0;
  const t0 = performance.now();
  import('./gota.js').then(m => m.gotaIntro(caja)).then(api => {
    if (!api) return; if (fin) { api.destruir(); return; }   /* si llega a mitad de la caída, toma el relevo */
    g3 = api; caja.classList.add('con-3d');
  }).catch(() => { });
  const paso = ahora => {
    if (fin) return;
    if (!inicio && (g3 || ahora - t0 > ESPERA)) inicio = ahora;
    const k = inicio ? Math.min(1, (ahora - inicio) / CAIDA) : 0;
    const y = k * k;                                   /* gravedad: cada vez más rápido */
    const estira = 1 + 0.38 * k;                        /* se alarga en lágrima mientras acelera */
    num.textContent = Math.round(k * 100);
    gotaCss.style.setProperty('--y', y.toFixed(4)); gotaCss.style.setProperty('--estira', estira.toFixed(3));
    g3?.poner(y, estira);
    if (k >= 1) { fin = true; chocar(); return; }
    requestAnimationFrame(paso);
  };
  const chocar = () => {
    const r = gotaCss.getBoundingClientRect();
    H.style.setProperty('--intro-x', (r.left + r.width / 2) + 'px'); H.style.setProperty('--intro-y', (r.bottom) + 'px');
    caja.classList.add('choca'); g3?.choca(); window.SONIDO?.tocar('explota');
    dispatchEvent(new Event('intro-choque'));
    setTimeout(() => { g3?.abrir(); H.classList.add('intro-fuera'); }, 200);
    setTimeout(() => { g3?.destruir(); caja.remove(); H.classList.remove('con-intro', 'intro-fuera'); H.style.removeProperty('--intro-x'); H.style.removeProperty('--intro-y'); }, g3 ? 2600 : 1600);
  };
  requestAnimationFrame(paso);
  return true;
}
