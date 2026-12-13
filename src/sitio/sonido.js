/* Sonido del sitio, todo sintetizado con Web Audio (sin archivos ni grabaciones de terceros).
   - Cada sección tiene su ambiente de fondo, muy bajo, que cambia con un fundido al bajar.
   - Los clics suenan distinto según la sección (madera, papel, tecla, máquina de escribir, campana).
   - Todo pasa por una reverberación corta para que suene en un espacio y no "pegado".
   - Banner de música: la canción suena sola mientras el banner está a la vista y se apaga al salir.
   Suena solo después del primer toque del visitante (regla del navegador) y se apaga con el
   altavoz de la cabecera (se recuerda). Con "reducir movimiento" empieza apagado. */
const H = document.documentElement;
let ctx = null, master = null, seco = null, eco = null;
let activo = (() => { try { const v = localStorage.getItem('sonido'); if (v) return v === '1'; } catch { } return !H.classList.contains('quieto'); })();
let seccion = 'inicio';

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.7;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    master.connect(comp); comp.connect(ctx.destination);
    seco = ctx.createGain(); seco.connect(master);
    /* reverberación: respuesta de una sala pequeña generada con ruido que decae */
    const n = ctx.sampleRate * 1.8, ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
    const conv = ctx.createConvolver(); conv.buffer = ir;
    eco = ctx.createGain(); eco.gain.value = 0.28; eco.connect(conv); conv.connect(master);
    iniciarAmbiente();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/* ---------- piezas ---------- */
function salida(pan = 0, mojado = 0.35) {
  const g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null, e = ctx.createGain();
  e.gain.value = mojado;
  if (p) { p.pan.value = pan; g.connect(p); p.connect(seco); p.connect(e); } else { g.connect(seco); g.connect(e); }
  e.connect(eco); return g;
}
function tono(f, t, dur, { tipo = 'sine', vol = 0.2, ataque = 0.003, glide = 0, pan = 0, mojado = 0.35, destino } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); if (glide) o.frequency.exponentialRampToValueAtTime(f * glide, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(destino || salida(pan, mojado)); o.start(t); o.stop(t + dur + 0.05);
}
/* campana FM: portadora + moduladora inarmónica, suena a metal o vidrio */
function fm(f, t, dur, { razon = 3.5, indice = 2, vol = 0.12, pan = 0, mojado = 0.5 } = {}) {
  const c = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
  c.frequency.value = f; m.frequency.value = f * razon;
  mg.gain.setValueAtTime(f * indice, t); mg.gain.exponentialRampToValueAtTime(f * 0.05, t + dur);
  m.connect(mg); mg.connect(c.frequency);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  c.connect(g); g.connect(salida(pan, mojado)); c.start(t); m.start(t); c.stop(t + dur + 0.05); m.stop(t + dur + 0.05);
}
let ruidoBuf = null;
function ruido(t, dur, { vol = 0.15, desde = 800, hasta = 3000, q = 0.8, tipo = 'bandpass', pan = 0, mojado = 0.3, destino } = {}) {
  if (!ruidoBuf) { ruidoBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = ruidoBuf; f.type = tipo; f.Q.value = q;
  f.frequency.setValueAtTime(desde, t); f.frequency.exponentialRampToValueAtTime(hasta, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(destino || salida(pan, mojado)); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
const azar = (a, b) => a + Math.random() * (b - a);

/* ---------- clic según la sección ---------- */
const CLIC = {
  inicio(t) { tono(azar(880, 940), t, 0.09, { tipo: 'sine', vol: 0.08, glide: 0.5 }); ruido(t, 0.02, { vol: 0.04, desde: 5000, hasta: 7000 }); },            /* madera suave */
  proyectos(t) { ruido(t, 0.06, { vol: 0.09, desde: 1800, hasta: 4200, q: 1.4, pan: azar(-.3, .3) }); tono(320, t, 0.05, { vol: 0.03, glide: 0.7 }); }, /* papel */
  servicios(t) { tono(azar(1500, 1650), t, 0.025, { tipo: 'square', vol: 0.025, mojado: 0.15 }); ruido(t, 0.03, { vol: 0.07, desde: 3000, hasta: 2000, q: 2 }); }, /* tecla */
  'sobre-mi'(t) { ruido(t, 0.018, { vol: 0.12, desde: 2500, hasta: 1500, q: 3 }); tono(180, t, 0.05, { tipo: 'triangle', vol: 0.05, glide: 0.6 }); }, /* máquina de escribir */
  stack(t) { fm(azar(1200, 1300), t, 0.25, { razon: 2.01, indice: 0.8, vol: 0.05 }); },                                                              /* vidrio */
  contacto(t) { fm(784, t, 0.9, { razon: 3.5, indice: 1.6, vol: 0.06 }); fm(1175, t + 0.06, 0.7, { razon: 3.5, indice: 1, vol: 0.035, pan: .3 }); },  /* campanita */
};

const SONIDOS = {
  clic(t) { (CLIC[seccion] || CLIC.inicio)(t); },
  moneda(t) { fm(1318, t, 1.8, { razon: 2.76, indice: 3, vol: 0.12 }); fm(1976, t + 0.07, 1.3, { razon: 2.76, indice: 2, vol: 0.06, pan: .25 }); ruido(t, 0.03, { vol: 0.08, desde: 6000, hasta: 9000 }); },
  hoja(t) { const p = azar(-.4, .4); ruido(t, 0.38, { vol: 0.1, desde: 500, hasta: 2600, q: 0.5, pan: p }); ruido(t + 0.3, 0.12, { vol: 0.08, desde: 900, hasta: 300, q: 0.7, pan: p }); },
  abrir(t) { ruido(t, 0.32, { vol: 0.07, desde: 300, hasta: 3200, q: 1.1 }); fm(660, t + 0.12, 0.5, { razon: 2, indice: 0.6, vol: 0.035 }); },
  cerrar(t) { ruido(t, 0.22, { vol: 0.06, desde: 2600, hasta: 400, q: 1.1 }); tono(440, t, 0.18, { vol: 0.03, glide: 0.5 }); },
  asoma(t) { tono(220, t, 0.28, { tipo: 'sine', vol: 0.09, glide: 2.2, mojado: 0.2 }); tono(440, t + 0.05, 0.22, { tipo: 'triangle', vol: 0.03, glide: 1.6 }); },
  /* metal líquido: el toque es una salpicadura (burbujas que suben de tono + chapoteo filtrado);
     pasar el cursor hace una burbuja suave; soltarla después de girarla, un estirón grave */
  /* la gota de la intro revienta: golpe grave, chasquido brillante, chapoteo y gotitas que caen después */
  explota(t) { tono(110, t, 0.35, { tipo: 'sine', vol: 0.32, glide: 0.45, mojado: 0.3 }); ruido(t, 0.05, { vol: 0.22, desde: 5000, hasta: 1800, q: 0.7 }); ruido(t + 0.01, 0.45, { vol: 0.12, desde: 1400, hasta: 260, q: 0.6, mojado: 0.5 }); tono(700, t, 0.08, { tipo: 'sine', vol: 0.1, glide: 2.8, mojado: 0.5 }); for (let i = 0; i < 7; i++) { const d = 0.18 + i * 0.09 + Math.random() * 0.07; tono(500 + Math.random() * 700, t + d, 0.07, { tipo: 'sine', vol: 0.05 * (1 - i / 9), glide: 2.2, pan: Math.random() * 1.6 - 0.8, mojado: 0.55 }); } },
  gota(t) { tono(260, t, 0.16, { tipo: 'sine', vol: 0.16, glide: 3.2, mojado: 0.45 }); tono(520, t + 0.07, 0.12, { tipo: 'sine', vol: 0.08, glide: 2.4, pan: -0.3, mojado: 0.5 }); tono(780, t + 0.13, 0.1, { tipo: 'sine', vol: 0.05, glide: 2, pan: 0.3, mojado: 0.55 }); ruido(t, 0.22, { vol: 0.05, desde: 900, hasta: 300 }); },
  burbuja(t) { tono(420 + Math.random() * 160, t, 0.09, { tipo: 'sine', vol: 0.045, glide: 2.6, mojado: 0.5 }); },
  estira(t) { tono(140, t, 0.35, { tipo: 'sine', vol: 0.09, glide: 0.6, mojado: 0.4 }); tono(210, t + 0.04, 0.3, { tipo: 'triangle', vol: 0.025, glide: 0.7, mojado: 0.4 }); },
  rebobinar(t) { ruido(t, 0.04, { vol: 0.14, desde: 1400, hasta: 900, q: 2 }); tono(95, t, 0.05, { tipo: 'square', vol: 0.05, mojado: 0 });
    ruido(t + 0.05, 0.9, { vol: 0.05, desde: 2000, hasta: 8000, q: 4 }); tono(260, t + 0.05, 0.9, { tipo: 'sawtooth', vol: 0.015, glide: 3.5, mojado: 0.1 }); },
};

/* ---------- ambiente por sección: notas largas y suaves que se cruzan al bajar ---------- */
const AMBIENTE = {
  inicio: [110, 164.8, 220, 329.6],          /* La abierto, cálido */
  proyectos: [98, 146.8, 196, 293.7],        /* Sol, más quieto */
  servicios: [130.8, 196, 261.6, 392],       /* Do, claro */
  'sobre-mi': [87.3, 130.8, 174.6, 261.6],   /* Fa, íntimo */
  stack: [123.5, 185, 246.9, 370],           /* Si, aireado */
  contacto: [146.8, 220, 293.7, 440],        /* Re, abierto y brillante */
};
const capas = {};
let ambienteVol = null;
function iniciarAmbiente() {
  ambienteVol = ctx.createGain(); ambienteVol.gain.value = 0.0001;
  const filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 900;
  ambienteVol.connect(filtro); filtro.connect(seco); filtro.connect(eco);
  for (const [id, notas] of Object.entries(AMBIENTE)) {
    const g = ctx.createGain(); g.gain.value = 0; g.connect(ambienteVol); capas[id] = g;
    notas.forEach((f, i) => {
      const o = ctx.createOscillator(), og = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = azar(-6, 6);
      og.gain.value = 0.05 / (i + 1);
      /* cada nota respira a su propio ritmo */
      lfo.frequency.value = azar(0.05, 0.13); lg.gain.value = 0.03 / (i + 1); lfo.connect(lg); lg.connect(og.gain);
      o.connect(og); og.connect(g); o.start(); lfo.start();
    });
  }
  ponerAmbiente();
}
function ponerAmbiente() {
  if (!ctx || !ambienteVol) return;
  const t = ctx.currentTime;
  ambienteVol.gain.setTargetAtTime(activo && !document.hidden ? (sonando ? 0.15 : 0.6) : 0.0001, t, 0.6);
  for (const [id, g] of Object.entries(capas)) g.gain.setTargetAtTime(id === seccion ? 1 : 0, t, 1.2);
}

/* ---------- easter egg: canción propia en bucle (8 compases, ~19 s) ---------- */
let sonando = false, sigCompas = 0, compas = 0, reloj = 0;
const BPM = 100, neg = 60 / BPM, sem = neg / 4;
const ACORDES = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 196, 246.9]];   /* Am · F · G · Em */
const BAJO = [[110, 0, 110, 0, 0, 110, 130.8, 0, 110, 0, 0, 98, 0, 98, 110, 0], [87.3, 0, 87.3, 0, 0, 87.3, 98, 0, 87.3, 0, 0, 110, 0, 98, 87.3, 0],
  [98, 0, 98, 0, 0, 98, 110, 0, 98, 0, 0, 123.5, 0, 110, 98, 0], [82.4, 0, 82.4, 0, 0, 82.4, 98, 0, 82.4, 0, 0, 98, 0, 110, 123.5, 0]];
const MELODIA = [[0, 659.3], [3, 587.3], [6, 523.3], [10, 587.3], [12, 659.3], [14, 784]];
function compasEn(t, n) {
  const a = n % 4, segunda = Math.floor(n / 4) % 2;
  for (let i = 0; i < 16; i++) {
    const s = t + i * sem + (i % 2 ? sem * 0.12 : 0);   /* swing */
    if (i % 8 === 0 || i === 10) { tono(120, s, 0.28, { vol: 0.32, glide: 0.35, mojado: 0.05 }); }                   /* bombo */
    if (i === 4 || i === 12) { ruido(s, 0.16, { vol: 0.16, desde: 1800, hasta: 1200, q: 0.7, mojado: 0.4 }); tono(190, s, 0.08, { vol: 0.08, glide: 0.6 }); } /* caja */
    ruido(s, i % 2 ? 0.03 : 0.05, { vol: i % 4 === 2 ? 0.05 : 0.025, desde: 8000, hasta: 10000, q: 1, tipo: 'highpass', pan: .2, mojado: 0.1 }); /* platillo */
    const b = BAJO[a][i]; if (b) tono(b, s, sem * 1.7, { tipo: 'sawtooth', vol: 0.09, glide: 0.995, mojado: 0.05 });
  }
  /* acordes de órgano en el contratiempo */
  [2, 6, 10, 14].forEach(i => ACORDES[a].forEach((f, k) => tono(f, t + i * sem, sem * 1.2, { tipo: 'square', vol: 0.018, pan: k - 1, mojado: 0.5 })));
  /* melodía silbada en la segunda vuelta */
  if (segunda) MELODIA.forEach(([i, f]) => { const v = a === 3 ? f * 0.89 : f; tono(v, t + i * sem, sem * 2.4, { tipo: 'sine', vol: 0.07, ataque: 0.03, pan: -.2, mojado: 0.6 }); });
}
function programar() {
  if (!sonando) return;
  while (sigCompas < ctx.currentTime + 0.5) { compasEn(sigCompas, compas++); sigCompas += 16 * sem; }
  reloj = setTimeout(programar, 120);
}
/* tu canción: public/musica/cancion.mp3. Suena al llegar al banner y al terminar vuelve a empezar.
   Si dejas de ver el banner, se detiene y no vuelve hasta que lo toquen otra vez.
   Si el archivo no existe, suena la canción sintetizada de arriba. */
const PISTAS = ['/musica/cancion.mp3'];
const VOLUMEN = 0.35;
let pista = -1, reproductor = null;
function pararTodo() {
  clearTimeout(reloj);
  if (reproductor) { reproductor.pause(); reproductor.src = ''; reproductor = null; }
}
function sintetizada() { compas = 0; sigCompas = ctx.currentTime + 0.85; programar(); }
function ponerPista(n) {
  pararTodo(); pista = n % PISTAS.length;
  sonando = true;
  const a = new Audio(PISTAS[pista]); a.volume = VOLUMEN; reproductor = a;
  let fallo = false;
  a.addEventListener('error', () => { if (fallo || reproductor !== a) return; fallo = true; reproductor = null; sintetizada(); }, { once: true });
  a.addEventListener('ended', () => { if (reproductor === a) ponerPista(pista + 1); });
  a.play().catch(err => { if (fallo || reproductor !== a) return; fallo = true; reproductor = null;
    /* el navegador bloquea el audio hasta que la persona toque algo: se espera ese primer toque */
    if (err && err.name === 'NotAllowedError') { sonando = false; esperarToque(); return; }
    sintetizada(); });
  ponerAmbiente();
  dispatchEvent(new CustomEvent('cancion', { detail: true }));
}
/* suave: la canción baja de volumen en ~1,8 s mientras sube el ambiente de fondo, y luego se detiene */
export function pararCancion(suave) {
  if (!sonando) return;
  const a = reproductor;
  if (suave && a) {
    reproductor = null; clearTimeout(reloj); sonando = false; ponerAmbiente();
    const v0 = a.volume, t0 = performance.now();
    const bajar = () => { const k = Math.min(1, (performance.now() - t0) / 1800); a.volume = Math.max(0, v0 * (1 - k) * (1 - k)); if (k < 1) requestAnimationFrame(bajar); else { a.pause(); a.src = ''; } };
    requestAnimationFrame(bajar);
  } else { pararTodo(); sonando = false; ponerAmbiente(); }
  dispatchEvent(new CustomEvent('cancion', { detail: false }));
}
/* la canción suena sola mientras el banner de música está a la vista */
let bannerVisto = false, esperando = false;
function empezar() { if (!activo || !bannerVisto || sonando || document.hidden) return; if (!audio()) return; ctx.resume?.(); ponerPista(0); }
function esperarToque() {
  if (esperando) return; esperando = true;
  const ya = () => { esperando = false; ['pointerdown', 'keydown', 'touchstart'].forEach(t => removeEventListener(t, ya, true)); empezar(); };
  ['pointerdown', 'keydown', 'touchstart'].forEach(t => addEventListener(t, ya, true));
}
export function alternarCancion() {
  if (!audio()) return false;
  ponerPista(pista + 1);
  return sonando;
}

export function tocar(nombre) {
  if (!activo || !SONIDOS[nombre]) return;
  if (!audio()) return;
  SONIDOS[nombre](ctx.currentTime + 0.005);
}

export function iniciarSonido() {
  window.SONIDO = { tocar };
  const b = document.getElementById('sonidoB');
  const pintar = () => { if (!b) return; b.setAttribute('aria-pressed', activo); b.setAttribute('aria-label', activo ? 'Silenciar sonidos' : 'Activar sonidos'); b.classList.toggle('mudo', !activo); };
  pintar();
  b?.addEventListener('click', () => {
    activo = !activo; try { localStorage.setItem('sonido', activo ? '1' : '0'); } catch { }
    pintar(); audio(); if (!activo) pararCancion(); ponerAmbiente(); if (activo) { tocar('clic'); empezar(); }
  });

  /* sección actual: cambia el ambiente y el tipo de clic */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seccion = e.target.id; ponerAmbiente(); } }), { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(AMBIENTE).forEach(id => { const s = document.getElementById(id); if (s) io.observe(s); });
  }
  document.addEventListener('visibilitychange', ponerAmbiente);
  /* al dejar de ver el banner de música, la canción se detiene y no vuelve sola */
  const banner = document.querySelector('.suena');
  if (banner && 'IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => {
    bannerVisto = e.intersectionRatio >= 0.45;
    if (bannerVisto) empezar(); else if (!e.isIntersecting || e.intersectionRatio < 0.2) pararCancion(true);
  }), { threshold: [0, 0.2, 0.45] }).observe(banner);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pararCancion(); else empezar(); });

  /* un solo escuchador para toda la página */
  document.addEventListener('click', e => {
    const el = e.target.closest?.('a, button, label'); if (!el || el === b) return;
    
    tocar('clic');
  }, { capture: true });

  new MutationObserver(ms => ms.forEach(m => { if (m.target.tagName === 'DIALOG') tocar(m.target.open ? 'abrir' : 'cerrar'); }))
    .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
}
