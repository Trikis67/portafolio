/* Visor de proyectos: al hacer clic en la foto de un recorte, el proyecto se abre en grande en el centro
   (casi pantalla completa) para ver cómo funciona. Si la figura trae data-clip="media/proyectos/x.webm",
   se reproduce el video (con la captura como póster); si no, se ve la captura a tamaño grande.
   Esc, clic fuera o × cierran; ← → pasan de proyecto. Sin JS los recortes siguen igual que siempre. */
const prjs = [...document.querySelectorAll('#projects .prj')].filter(p => p.querySelector('.prensa .pr-main'));
if (prjs.length && 'HTMLDialogElement' in window) {
  const H = document.documentElement;
  const dlg = document.createElement('dialog');
  dlg.className = 'visor';
  dlg.setAttribute('aria-label', 'Proyecto en grande');
  dlg.innerHTML = `<div class="vs-hoja" data-lenis-prevent>
    <div class="vs-cab"><span class="vs-fig"></span><span class="vs-n"></span><button type="button" class="vs-x" aria-label="Cerrar">×</button></div>
    <div class="vs-media"></div>
    <div class="vs-pie"><div class="vs-txt"><p class="vs-k"></p><h3 class="vs-h"></h3><p class="vs-l"></p></div><div class="vs-row"></div></div>
    <button type="button" class="vs-b vs-ant" aria-label="Proyecto anterior">←</button><button type="button" class="vs-b vs-sig" aria-label="Proyecto siguiente">→</button>
  </div>`;
  document.body.appendChild(dlg);
  const $ = s => dlg.querySelector(s), media = $('.vs-media');
  const reducido = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let act = 0, origen = null;

  const pintar = i => {
    act = (i + prjs.length) % prjs.length;
    const p = prjs[act], fig = p.querySelector('.prensa'), img = fig.querySelector('.pr-main'), clip = fig.dataset.clip;
    const mov = fig.querySelector('.pr-mob'), celular = matchMedia('(max-width:760px)').matches;
    const ancha = (img.getAttribute('srcset') || '').split(',').map(s => s.trim().split(' ')[0]).pop() || img.currentSrc || img.src;
    const grande = (!clip && celular && mov && mov.getAttribute('src')) || ancha;   /* con video, el póster es la captura horizontal como el clip */
    media.innerHTML = '';
    if (clip) {
      const v = document.createElement('video');
      Object.assign(v, { src: clip, poster: grande, muted: true, loop: true, playsInline: true, controls: true, autoplay: !reducido, preload: 'auto' });
      v.setAttribute('aria-label', img.alt);
      v.setAttribute('muted', ''); media.appendChild(v);
      if (!reducido) v.play().catch(() => {});   /* con "reducir movimiento" queda en pausa y se le da play a mano */
    } else {
      const im = new Image(); im.src = grande; im.alt = img.alt; im.decoding = 'async';
      media.appendChild(im);
    }
    const t = sel => (p.querySelector(sel) || {}).textContent || '';
    $('.vs-fig').textContent = t('.prensa figcaption');
    $('.vs-n').textContent = `${act + 1} / ${prjs.length}`;
    $('.vs-k').innerHTML = (p.querySelector('.prj-k') || {}).innerHTML || '';
    $('.vs-h').textContent = t('h3');
    $('.vs-l').textContent = t('.prj-l');
    const row = $('.vs-row'); row.innerHTML = '';
    const r = p.querySelector('.row'); if (r) row.append(...[...r.children].map(a => a.cloneNode(true)));
    window.__proyActivo = p; dispatchEvent(new CustomEvent('proyecto', { detail: p }));
  };
  /* el cursor propio del sitio (#cd punto, #cr aro) vive en la página; el visor se abre en la capa superior y lo taparía,
     así que mientras está abierto el cursor se muda dentro del visor y al cerrar vuelve a su lugar */
  const cursor = ['#cd', '#cr'].map(s => document.querySelector(s)).filter(Boolean), casa = cursor.map(c => [c.parentNode, c.nextSibling]);
  const abrir = i => { origen = document.activeElement; pintar(i); H.classList.add('visor-on'); dlg.showModal(); dlg.append(...cursor); $('.vs-x').focus(); };
  const cerrar = () => { if (dlg.open) dlg.close(); };
  dlg.addEventListener('close', () => { for (let k = cursor.length - 1; k >= 0; k--) casa[k][0].insertBefore(cursor[k], casa[k][1]);   /* al revés: #cd vuelve antes de #cr */ H.classList.remove('visor-on'); media.innerHTML = ''; if (origen && origen.focus) origen.focus({ preventScroll: true }); });
  dlg.addEventListener('click', e => { if (e.target === dlg) cerrar(); });          /* clic en el fondo oscuro */
  $('.vs-x').addEventListener('click', cerrar);
  $('.vs-ant').addEventListener('click', () => pintar(act - 1));
  $('.vs-sig').addEventListener('click', () => pintar(act + 1));
  dlg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') pintar(act - 1); else if (e.key === 'ArrowRight') pintar(act + 1); });

  /* en cada recorte: la foto se vuelve un botón con la pista "▶ Ver cómo funciona" */
  prjs.forEach((p, i) => {
    const caja = p.querySelector('.pr-img');
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'vs-abrir';
    b.innerHTML = `<span>${p.querySelector('.prensa').dataset.clip ? '▶ Ver cómo funciona' : '⤢ Ver en grande'}</span>`;
    b.setAttribute('aria-label', `Ver ${(p.querySelector('h3') || {}).textContent || 'el proyecto'} en grande`);
    b.addEventListener('click', () => abrir(i));
    caja.appendChild(b);
  });
}
