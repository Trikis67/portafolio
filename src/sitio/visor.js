/* Proyectos: al pasar el cursor, la tarjeta con clip lo reproduce en silencio; al hacer clic se abre el visor grande
   con el video (o la captura), la descripción, lo que aprendí y los enlaces. ← → pasan de proyecto; Esc o clic fuera cierran. */
import { $, $$, quieto } from './ui.js';

export function iniciarVisor() {
  const proys = $$('.proy'); if (!proys.length) return;
  const fino = matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* vista previa al pasar el cursor (solo computadora y sin "reducir movimiento") */
  if (fino && !quieto) proys.forEach(p => {
    const clip = p.dataset.clip; if (!clip) return;
    const caja = $('.proy-media', p); let v = null;
    p.addEventListener('mouseenter', () => {
      if (!v) { v = document.createElement('video'); Object.assign(v, { src: clip, muted: true, loop: true, playsInline: true, preload: 'auto' }); v.setAttribute('muted', ''); v.setAttribute('aria-hidden', 'true'); caja.prepend(v); v.addEventListener('playing', () => v.classList.add('listo')); }
      v.play().catch(() => {});
    });
    p.addEventListener('mouseleave', () => { if (v) { v.pause(); v.classList.remove('listo'); } });
  });

  if (!('HTMLDialogElement' in window)) return;
  const H = document.documentElement, dlg = document.createElement('dialog');
  dlg.className = 'visor'; dlg.setAttribute('aria-label', 'Proyecto en grande');
  dlg.innerHTML = `<button class="vs-x" type="button" aria-label="Cerrar">×</button><div class="vs-hoja"><div class="vs-media"></div>
   <div class="vs-info"><h3></h3><dl class="vs-datos"></dl><div class="vs-nota"></div><div class="proy-a"></div>
   <button class="vs-sig" type="button"><span class="vs-sig-moneda" aria-hidden="true"><img alt="" decoding="async"></span><span class="vs-sig-txt"><small>Siguiente</small><b></b></span></button>
   <div class="vs-pie"><span class="vs-n" role="status"></span><button class="vs-b" type="button" data-d="-1" aria-label="Proyecto anterior">←</button><button class="vs-b" type="button" data-d="1" aria-label="Proyecto siguiente">→</button></div></div></div>`;
  document.body.append(dlg);
  const media = $('.vs-media', dlg); let act = 0, origen = null;

  const pintar = i => {
    act = (i + proys.length) % proys.length;
    const p = proys[act], img = $('.proy-media img', p), clip = p.dataset.clip;
    const grande = (img.getAttribute('srcset') || '').split(',').map(s => s.trim().split(' ')[0]).pop() || img.src;
    media.replaceChildren();
    if (clip) {
      const v = document.createElement('video');
      Object.assign(v, { src: clip, poster: grande, muted: true, loop: true, playsInline: true, controls: true, preload: 'auto' });
      v.setAttribute('muted', ''); v.setAttribute('aria-label', img.alt); media.append(v);
      if (!quieto) v.play().catch(() => {});
    } else { const im = new Image(); im.src = grande; im.alt = img.alt; media.append(im); }
    $('h3', dlg).textContent = $('h3', p).textContent;
    /* datos grabados, como el reverso de una moneda: todo sale de la tarjeta (nada inventado) */
    const k = $('.proy-k', p), pastilla = $('.vivo,.ver-n', k);
    const tipo = k.textContent.replace(pastilla?.textContent || '', '').trim();
    const enlaces = $$('.proy-a a', p).map(a => a.textContent.trim());
    const estado = pastilla ? (pastilla.classList.contains('vivo') ? pastilla.textContent.trim() : 'Versión ' + pastilla.textContent.trim().replace(/^v/, ''))
      : enlaces.includes('Descargar') ? 'Para descargar' : 'Código en GitHub';
    const hecho = $$('.etiquetas li', p).map(li => li.textContent.trim()).join(' · ');
    const filas = [['Tipo', tipo], ['Estado', estado], ['Hecho con', hecho]].filter(f => f[1]);
    $('.vs-datos', dlg).replaceChildren(...filas.map(([t, v]) => { const d = document.createElement('div'); d.innerHTML = '<dt></dt><dd></dd>'; d.firstChild.textContent = t; d.lastChild.textContent = v; return d; }));
    const nota = $('.nota', p), caja = $('.vs-nota', dlg);
    caja.replaceChildren(...(nota ? [...nota.children].filter(c => c.tagName !== 'SUMMARY').map(c => c.cloneNode(true)) : []));
    $('.proy-a', dlg).replaceChildren(...$$('.proy-a a', p).map(a => a.cloneNode(true)));
    /* contador grande "01 ⁄ 05" */
    const dos = n => String(n).padStart(2, '0');
    $('.vs-n', dlg).innerHTML = `<b>${dos(act + 1)}</b><i aria-hidden="true">⁄</i><span>${dos(proys.length)}</span>`;
    $('.vs-n', dlg).setAttribute('aria-label', `Proyecto ${act + 1} de ${proys.length}`);
    /* siguiente proyecto como una moneda con su captura adentro */
    const sig = proys[(act + 1) % proys.length], simg = $('.proy-media img', sig);
    const sb = $('.vs-sig', dlg); $('img', sb).src = simg.currentSrc || simg.src; $('b', sb).textContent = $('h3', sig).textContent;
    sb.setAttribute('aria-label', 'Siguiente proyecto: ' + $('h3', sig).textContent);
  };
  /* se abre "desde" la tarjeta tocada: el punto de origen de la animación es el centro de esa imagen */
  /* cierre breve (160 ms) antes de quitarlo de verdad; si se vuelve a abrir a medio cierre, el cierre se cancela */
  let cerrando = false, tCierre = 0;
  const abrir = i => {
    if (cerrando) { clearTimeout(tCierre); cerrando = false; }
    if (!dlg.open) origen = document.activeElement;
    pintar(i); H.classList.add('visor-on');
    if (!dlg.open) dlg.showModal();
    const r = $('.proy-media', proys[i]).getBoundingClientRect(), d = dlg.getBoundingClientRect();
    dlg.style.transformOrigin = `${r.left + r.width / 2 - d.left}px ${r.top + r.height / 2 - d.top}px`;
    dlg.classList.remove('sale', 'entra'); void dlg.offsetWidth; dlg.classList.add('entra'); $('.vs-x', dlg).focus();
  };
  const cerrar = () => {
    if (!dlg.open || cerrando) return;
    if (quieto) return dlg.close();
    cerrando = true; dlg.classList.remove('entra'); dlg.classList.add('sale');
    tCierre = setTimeout(() => { cerrando = false; dlg.classList.remove('sale'); H.classList.remove('visor-on'); dlg.close(); }, 160);
  };
  dlg.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });   /* Esc */
  dlg.addEventListener('close', () => { H.classList.remove('visor-on'); media.replaceChildren(); origen?.focus?.({ preventScroll: true }); });
  dlg.addEventListener('click', e => { if (e.target === dlg) cerrar(); });
  $('.vs-x', dlg).addEventListener('click', cerrar);
  $$('.vs-b', dlg).forEach(b => b.addEventListener('click', () => pasar(+b.dataset.d)));
  /* la moneda del siguiente proyecto: al tocarla se voltea y lleva al siguiente */
  const sigB = $('.vs-sig', dlg);
  sigB.addEventListener('click', () => {
    pasar(1);
    if (quieto) return;
    sigB.classList.remove('gira'); void sigB.offsetWidth; sigB.classList.add('gira');
  });
  /* pasar de un proyecto a otro: el nuevo entra desde el lado hacia el que avanzas (siguiente = desde la derecha) */
  const pasar = d => {
    pintar(act + d);
    if (quieto) return;
    dlg.style.setProperty('--dir', d);
    for (const el of [media, $('.vs-info', dlg)]) { el.classList.remove('cambia'); void el.offsetWidth; el.classList.add('cambia'); }
  };
  dlg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') pasar(-1); else if (e.key === 'ArrowRight') pasar(1); });
  proys.forEach((p, i) => { $('.proy-media', p).addEventListener('click', () => abrir(i)); $('.proy-como', p)?.addEventListener('click', () => abrir(i)); });
}
