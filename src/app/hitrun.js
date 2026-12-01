/* Easter egg: Hit & Run (comando secreto en la terminal) */
import { term, ti, add } from './principal.js';
/* ===== EASTER EGG: Hit & Run (comando secreto en la terminal) ===== */
(function(){
 const URL_JUEGO='https://shar-wasm.cjoseph.workers.dev/?skipmovie';
 const SECRETOS=['simpsons','springfield','hitandrun','hit and run'];   // no aparecen en 'help'
 term.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.target!==ti)return;
  const v=ti.value.trim().toLowerCase();
  if(!SECRETOS.includes(v))return;
  e.stopImmediatePropagation();
  add(`<span class="tu">guest@gabrielsolis:~$</span> ${v}`,'');
  add('🍩 Easter egg desbloqueado. Cargando Springfield...','tc');
  add(`Si no se abre, <a href="${URL_JUEGO}" target="_blank" rel="noopener" style="color:var(--accent);text-decoration:underline">haz clic aquí ↗</a>`);
  ti.value='';ti.blur();
  setTimeout(()=>window.open(URL_JUEGO,'_blank','noopener'),400);
 },true);
})();
