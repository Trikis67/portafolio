/* Movimiento de la página (todo se apaga con "reducir movimiento" y casi todo en táctiles):
   - titulares que suben palabra por palabra desde una ranura al entrar en pantalla
   - las cifras de la portada cuentan desde cero
   - una luz suave sigue al cursor sobre el fondo oscuro
   - los botones se dejan atraer un poco por el cursor (magnéticos)
   - las tarjetas de proyecto se inclinan hacia el cursor y su imagen se destapa al entrar
   - una línea de avance en la cabecera y una cinta con el stack que corre sola
   Regla de rendimiento: nada cambia variables CSS en :root por cuadro; solo transform/opacity en elementos sueltos. */
import { $, $$, quieto } from './ui.js';

const fino = matchMedia('(hover:hover) and (pointer:fine)').matches;

/* parte los titulares en palabras dentro de una ranura (el texto sigue completo para lectores de pantalla) */
function partirTitulares() {
  $$('h1, .sec-cab h2, .yo-txt h2, .contacto h2').forEach(h => {
    if (h.dataset.partido) return; h.dataset.partido = 1; h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    let i = 0;
    const envolver = nodo => {
      [...nodo.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const f = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return; if (/^\s+$/.test(p)) { f.append(p); return; }
            const r = document.createElement('span'); r.className = 'ranura'; r.setAttribute('aria-hidden', 'true');
            const w = document.createElement('span'); w.className = 'pal'; w.style.setProperty('--n', i++); w.textContent = p; r.append(w); f.append(r);
          });
          n.replaceWith(f);
        } else if (n.nodeType === 1) envolver(n);
      });
    };
    envolver(h); h.classList.add('partido');
  });
}

function contar() {
  $$('.cifras dd').forEach(dd => {
    const m = dd.textContent.match(/^(\D*)([\d.,]+)(.*)$/); if (!m) return;
    const fin = parseFloat(m[2].replace(',', '.')), pre = m[1], post = m[3];
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const t0 = performance.now(), dur = 1400;
      const paso = t => { const k = Math.min(1, (t - t0) / dur), ease = 1 - Math.pow(1 - k, 4); dd.textContent = pre + Math.round(fin * ease) + post; if (k < 1) requestAnimationFrame(paso); };
      requestAnimationFrame(paso);
    });
    io.observe(dd);
  });
}

function luzCursor() {
  const luz = document.createElement('div'); luz.className = 'luz-cursor'; luz.setAttribute('aria-hidden', 'true'); document.body.append(luz);
  let x = innerWidth / 2, y = innerHeight / 3, lx = x, ly = y, corriendo = false;
  const mover = () => { lx += (x - lx) * 0.12; ly += (y - ly) * 0.12; luz.style.transform = `translate3d(${lx}px,${ly}px,0)`; corriendo = Math.abs(x - lx) + Math.abs(y - ly) > 0.5; if (corriendo) requestAnimationFrame(mover); };
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; luz.classList.add('on'); if (!corriendo) { corriendo = true; requestAnimationFrame(mover); } }, { passive: true });
  document.addEventListener('pointerleave', () => luz.classList.remove('on'));
}

function magneticos() {
  $$('.boton, .vs-b, .term-abrir, .menu a').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); b.style.transform = `translate(${dx * 0.18}px,${dy * 0.28}px)`; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
}

function inclinar() {
  $$('.proy').forEach(p => {
    p.addEventListener('pointermove', e => { const r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; p.style.transform = `perspective(1200px) rotateX(${-y * 3}deg) rotateY(${x * 4}deg) translateY(-3px)`; p.style.setProperty('--gx', (x + 0.5) * 100 + '%'); p.style.setProperty('--gy', (y + 0.5) * 100 + '%'); });
    p.addEventListener('pointerleave', () => { p.style.transform = ''; });
  });
}

function avance() {
  const barra = document.createElement('div'); barra.className = 'avance'; barra.setAttribute('aria-hidden', 'true'); $('#cab')?.append(barra);
  let pend = false;
  const poner = () => { pend = false; const k = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight); barra.style.transform = `scaleX(${k})`; };
  addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(poner); } }, { passive: true }); poner();
}

/* números grandes de fondo (parallax) y línea de la trayectoria que se llena; un solo manejador de scroll por cuadro */
function alBajar() {
  const secciones = $$('.seccion[data-num]'), linea = $('.linea'), pasos = linea ? $$('li', linea) : [];
  let pend = false;
  const poner = () => {
    pend = false; const H = innerHeight;
    secciones.forEach(s => { const r = s.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return; s.style.setProperty('--py', (-r.top * 0.12).toFixed(1) + 'px'); });
    if (linea) {
      const r = linea.getBoundingClientRect(), k = Math.min(1, Math.max(0, (H * 0.62 - r.top) / r.height));
      linea.style.setProperty('--llena', k.toFixed(3));
      pasos.forEach(li => li.classList.toggle('encendido', li.getBoundingClientRect().top < H * 0.62));
    }
  };
  addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(poner); } }, { passive: true });
  addEventListener('resize', poner); poner();
}

/* rótulos "acuñados": al entrar en pantalla las letras pasan por símbolos de moneda y se asientan de izquierda a derecha */
function acunar() {
  const SIM = '$¢£¥€₡₲#0123456789';
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const el = e.target, final = el.textContent, t0 = performance.now(), dur = 700 + final.length * 18;
    const paso = t => {
      const k = Math.min(1, (t - t0) / dur), fijas = Math.floor(k * final.length);
      el.textContent = final.split('').map((c, i) => i < fijas || c === ' ' || c === '·' ? c : SIM[Math.random() * SIM.length | 0]).join('');
      if (k < 1) requestAnimationFrame(paso); else el.textContent = final;
    };
    requestAnimationFrame(paso);
  }), { rootMargin: '0px 0px -10% 0px' });
  $$('.seccion .rotulo').forEach(r => { r.setAttribute('aria-label', r.textContent); io.observe(r); });
}

/* en táctiles, tocar una tecnología la enciende (y apaga la anterior) */
function tocarTecs() {
  let prev = null;
  $$('.tec').forEach(t => t.addEventListener('click', () => { prev?.classList.remove('encendida'); if (prev !== t) { t.classList.add('encendida'); prev = t; } else prev = null; }));
}

/* índices para que las cosas entren una tras otra */
function escalonar() {
  $$('.pasos li').forEach((e, i) => e.style.setProperty('--n', i));
  $$('.stack span').forEach((e, i) => e.style.setProperty('--n', i));
}

export function iniciarMovimiento() {
  avance(); escalonar(); tocarTecs();
  if (!quieto && 'IntersectionObserver' in window) acunar();
  if (!quieto) alBajar(); else $$('.linea li').forEach(li => li.classList.add('encendido'));
  if (quieto) return;
  partirTitulares(); contar();
  if (fino) { luzCursor(); magneticos(); inclinar(); }
}
