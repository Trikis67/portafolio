/* Página de caso: al tocar un proyecto, su captura crece desde la tarjeta hasta llenar la pantalla y se abre
   una página larga con su historia, en los colores de ese proyecto: portada a pantalla completa, datos,
   la idea en grande (se ilumina al bajar), el video, qué hace, lo que aprendí, enlaces y el siguiente proyecto.
   Todo el contenido sale de la tarjeta del proyecto en el HTML (nada inventado). Esc o la X cierran. */
import { $, $$, quieto } from './ui.js';
import { revelar } from './revela.js';

/* colores por proyecto: fondo, tinta, acento (los mismos tonos de los fondos de cada hoja) */
const COLORES = {
  periodico: ['#f4efe6', '#1b1a17', '#e4572e'],
  etiqueta: ['#f2ebdf', '#2b2118', '#a8823f'],
  milimetrado: ['#14110d', '#f2ead8', '#f3a712'],
  boleto: ['#170908', '#f6e6dc', '#e0465b'],
  agenda: ['#eee6da', '#1d2422', '#0f7a6c'],
};

export function iniciarCaso() {
  const proys = $$('#proyectos .proy'); if (!proys.length || !('HTMLDialogElement' in window)) return;
  const H = document.documentElement, dlg = document.createElement('dialog');
  dlg.className = 'caso'; dlg.setAttribute('aria-label', 'Proyecto');
  document.body.append(dlg);
  let act = 0, origen = null;

  const grandeDe = img => (img.getAttribute('srcset') || '').split(',').map(s => s.trim().split(' ')[0]).pop() || img.src;
  const txt = (el, s) => { const e = document.createElement(el); e.textContent = s; return e; };

  const pintar = i => {
    act = (i + proys.length) % proys.length;
    const p = proys[act], img = $('.proy-media img', p), [fondo, tinta, acento] = COLORES[p.dataset.papel] || COLORES.milimetrado;
    dlg.style.setProperty('--c-fondo', fondo); dlg.style.setProperty('--c-tinta', tinta); dlg.style.setProperty('--c-acento', acento);
    const titulo = $('h3', p).textContent, k = $('.proy-k', p), pastilla = $('.vivo,.ver-n', k);
    const tipo = k.textContent.replace(pastilla?.textContent || '', '').trim();
    const nota = $('.nota', p), partes = nota ? [...nota.children].filter(c => c.tagName !== 'SUMMARY') : [];
    const idea = partes.find(c => c.tagName === 'P')?.textContent || $('.proy-l', p).textContent;
    const aprendiI = partes.findIndex(c => c.tagName === 'H4');
    const hace = partes.find((c, j) => c.tagName === 'UL' && (aprendiI < 0 || j < aprendiI));
    const aprendi = aprendiI >= 0 ? partes.slice(aprendiI + 1).find(c => c.tagName === 'UL') : null;
    const hecho = $$('.etiquetas li', p).map(li => li.textContent.trim());
    const sig = proys[(act + 1) % proys.length];
    const n2 = n => String(n).padStart(2, '0');

    dlg.innerHTML = `
      <div class="ca-barra"><span class="ca-num">${n2(act + 1)} / ${n2(proys.length)}</span><button class="ca-x" type="button" aria-label="Cerrar">Cerrar <span aria-hidden="true">×</span></button></div>
      <header class="ca-portada"><div class="ca-foto"><img alt=""></div>
        <div class="ca-cab"><p class="ca-tipo"></p><h2 class="ca-titulo"></h2><p class="ca-dato"></p></div></header>
      <section class="ca-meta"></section>
      <section class="ca-idea"><p class="ca-idea-k">La idea</p><p class="ca-idea-t"></p></section>
      <section class="ca-media"></section>
      <section class="ca-lista ca-hace"><h3>Qué hace</h3><ol></ol></section>
      <section class="ca-lista ca-aprendi"><h3>Lo que aprendí</h3><ol></ol></section>
      <section class="ca-enlaces"></section>
      <button class="ca-sig" type="button"><span class="ca-sig-k">Siguiente proyecto</span><span class="ca-sig-t"></span><span class="ca-sig-img"><img alt="" loading="lazy"></span></button>`;
    const foto = $('.ca-foto img', dlg); foto.src = grandeDe(img); foto.alt = img.alt;
    $('.ca-tipo', dlg).textContent = tipo; $('.ca-titulo', dlg).textContent = titulo;
    $('.ca-dato', dlg).textContent = $('.proy-dato', p)?.textContent || $('.proy-l', p).textContent;
    const filas = [['Tipo', tipo], ['Estado', pastilla ? pastilla.textContent.trim() : 'Código en GitHub'], ['Hecho con', hecho.join(' · ')], ['Año', '2026']];
    $('.ca-meta', dlg).replaceChildren(...filas.filter(f => f[1]).map(([t, v]) => { const d = document.createElement('div'); d.append(txt('small', t), txt('b', v)); return d; }));
    $('.ca-idea-t', dlg).textContent = idea;
    /* video si hay; si no, la captura en grande dentro de un marco */
    const caja = $('.ca-media', dlg);
    if (p.dataset.clip) {
      const v = document.createElement('video');
      Object.assign(v, { src: p.dataset.clip, poster: grandeDe(img), muted: true, loop: true, playsInline: true, preload: 'metadata' });
      v.setAttribute('muted', ''); v.setAttribute('aria-label', img.alt); caja.append(v);
      new IntersectionObserver(([e]) => { if (e.isIntersecting && !quieto) v.play().catch(() => {}); else v.pause(); }, { root: dlg }).observe(v);
    } else { const im = new Image(); im.src = grandeDe(img); im.alt = img.alt; im.loading = 'lazy'; caja.append(im); }
    const llenar = (sel, ul) => { const ol = $(sel + ' ol', dlg); if (!ul) { $(sel, dlg).remove(); return; } ol.replaceChildren(...[...ul.children].map((li, j) => { const e = document.createElement('li'); e.append(txt('span', n2(j + 1)), txt('p', li.textContent)); return e; })); };
    llenar('.ca-hace', hace); llenar('.ca-aprendi', aprendi);
    $('.ca-enlaces', dlg).replaceChildren(...$$('.proy-a a', p).map(a => { const c = a.cloneNode(true); c.className = 'ca-enlace'; return c; }));
    $('.ca-sig-t', dlg).textContent = $('h3', sig).textContent;
    const simg = $('.proy-media img', sig); $('.ca-sig-img img', dlg).src = simg.currentSrc || simg.src;
    $('.ca-x', dlg).addEventListener('click', cerrar);
    $('.ca-sig', dlg).addEventListener('click', () => { dlg.scrollTo({ top: 0 }); pintar(act + 1); entrar(null); });
    revelar($('.ca-idea-t', dlg), dlg);
    /* aparecer al bajar, dentro del caso */
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('dentro'); io.unobserve(e.target); } }), { root: dlg, rootMargin: '0px 0px -12% 0px' });
    $$('.ca-meta > div, .ca-media, .ca-lista li, .ca-enlaces, .ca-sig', dlg).forEach(el => io.observe(el));
  };

  /* la captura crece desde la tarjeta (FLIP): se mide dónde termina y se anima desde el rectángulo de la tarjeta */
  const entrar = desde => {
    dlg.scrollTop = 0;
    if (quieto) return;
    dlg.classList.remove('listo'); void dlg.offsetWidth;
    const foto = $('.ca-foto', dlg), fin = foto.getBoundingClientRect();
    if (desde) {
      const sx = desde.width / fin.width, sy = desde.height / fin.height;
      foto.animate([{ transform: `translate(${desde.left - fin.left}px,${desde.top - fin.top}px) scale(${sx},${sy})`, borderRadius: '18px' }, { transform: 'none', borderRadius: '16px' }],
        { duration: 760, easing: 'cubic-bezier(.77,0,.175,1)' });

    }
    setTimeout(() => dlg.classList.add('listo'), desde ? 520 : 60);
  };
  const abrir = i => {
    origen = document.activeElement;
    const r = $('.proy-media', proys[i]).getBoundingClientRect();
    pintar(i); H.classList.add('caso-on'); dlg.showModal(); entrar(r); $('.ca-x', dlg).focus({ preventScroll: true });
    window.SONIDO?.tocar('abrir');
  };
  const cerrar = () => {
    if (!dlg.open) return;
    if (quieto) { dlg.close(); return; }
    dlg.classList.add('sale');
    setTimeout(() => { dlg.classList.remove('sale', 'listo'); dlg.close(); }, 320);
  };
  dlg.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
  dlg.addEventListener('close', () => { H.classList.remove('caso-on'); dlg.replaceChildren(); origen?.focus?.({ preventScroll: true }); });
  dlg.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { pintar(act + 1); entrar(null); } else if (e.key === 'ArrowLeft') { pintar(act - 1); entrar(null); } });
  /* la foto de portada se aleja despacio al bajar dentro del caso */
  dlg.addEventListener('scroll', () => { const f = $('.ca-foto img', dlg); if (f && !quieto) f.style.translate = `0 ${dlg.scrollTop * 0.25}px`; }, { passive: true });
  proys.forEach((p, i) => {
    const abrirAqui = e => { e.preventDefault(); e.stopImmediatePropagation(); abrir(i); };
    $('.proy-media', p).addEventListener('click', abrirAqui, true);
    $('.proy-como', p)?.addEventListener('click', abrirAqui, true);
  });
}
