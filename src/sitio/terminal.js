/* Terminal escondida: se abre con "/" o con el botón del pie. "te amo" carga amor.js (solo en ese momento). */
import { $, avisar, copiar } from './ui.js';

const CORREO = 'gabrielsolis8002@icloud.com';
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

export function iniciarTerminal() {
  const t = $('#term'), sal = $('#termSal'), f = $('#termF'), inp = $('#termIn'), cuerpo = $('#termCuerpo');
  if (!t) return;
  const historial = []; let pos = 0;
  const linea = (html, c = '') => { const p = document.createElement('p'); p.className = c; p.innerHTML = html; sal.append(p); while (sal.children.length > 80) sal.firstChild.remove(); cuerpo.scrollTop = cuerpo.scrollHeight; };
  /* abre desde su botón (abajo a la izquierda) y se cierra más rápido de lo que abre; reabrir a medio cierre lo cancela */
  let tCierre = 0;
  const abrir = () => {
    clearTimeout(tCierre); t.classList.remove('sale'); t.hidden = false; t.classList.add('entra');
    if (!sal.children.length) linea('Hola 👋 Escribe <b>help</b> para ver los comandos.'); setTimeout(() => inp.focus(), 30);
  };
  const cerrar = () => {
    if (t.hidden) return; t.classList.remove('entra'); t.classList.add('sale');
    clearTimeout(tCierre); tCierre = setTimeout(() => { t.hidden = true; t.classList.remove('sale'); }, 140);
  };
  const ir = id => { cerrar(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); };

  const CMD = {
    help: () => linea('Comandos: ' + ['about', 'proyectos', 'servicios', 'stack', 'contacto', 'github', 'cv', 'correo', 'whatsapp', 'matrix', 'clear', 'exit'].map(c => `<span class="c">${c}</span>`).join(', ')),
    about: () => linea('Luis Gabriel Solís García — estudiante de Ingeniería en Ciencias y Sistemas en la USAC. Construyo tiendas, bots y apps.'),
    proyectos: () => ir('proyectos'), servicios: () => ir('servicios'), stack: () => ir('stack'), contacto: () => ir('contacto'),
    github: () => linea('<a href="https://github.com/Trikis67" target="_blank" rel="noopener">github.com/Trikis67 ↗</a>'),
    cv: () => linea('<a href="/Gabriel-Solis-CV.pdf" target="_blank" rel="noopener">Gabriel-Solis-CV.pdf ↗</a>'),
    correo: () => { copiar(CORREO); linea(CORREO + ' (copiado)'); },
    whatsapp: () => linea('<a href="https://wa.me/50234405335" target="_blank" rel="noopener">+502 3440-5335 ↗</a>'),
    clear: () => sal.replaceChildren(),
    exit: cerrar,
    matrix: () => { let n = 0; const iv = setInterval(() => { linea(Array.from({ length: 28 }, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*'[Math.random() * 40 | 0]).join(' '), 'mx'); if (++n > 18) { clearInterval(iv); linea('Conexión Matrix finalizada.'); } }, 80); },
  };

  /* "te amo": amor.js se descarga solo ahora */
  const amor = () => {
    linea('❤️');
    if (window.loveOpen) return window.loveOpen();
    const s = document.createElement('script'); s.src = '/amor.js?v=5';
    s.onload = () => window.loveOpen ? window.loveOpen() : avisar('No se pudo abrir');
    s.onerror = () => avisar('No se pudo abrir'); document.head.append(s);
  };

  f.addEventListener('submit', e => {
    e.preventDefault();
    const crudo = inp.value.trim(), v = crudo.toLowerCase(); if (!v) return;
    historial.push(crudo); pos = historial.length; inp.value = '';
    linea(`<span class="term-u">~$</span> ${esc(crudo)}`, 'yo');
    if (v === 'te amo') return amor();
    (CMD[v] || (() => linea(`Comando no reconocido: '${esc(crudo)}'. Escribe help.`, 'err')))();
  });
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && pos > 0) { inp.value = historial[--pos]; e.preventDefault(); }
    else if (e.key === 'ArrowDown') { pos = Math.min(historial.length, pos + 1); inp.value = historial[pos] || ''; e.preventDefault(); }
    else if (e.key === 'Escape') cerrar();
  });
  $('#termX').addEventListener('click', cerrar);
  $('#termAbrir')?.addEventListener('click', abrir);
  addEventListener('keydown', e => {
    if (e.key === '/' && t.hidden && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) && !document.querySelector('dialog[open]')) { e.preventDefault(); abrir(); }
  });
}
