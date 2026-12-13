/* "Dibuja tu proyecto" (Proyectos): una hoja cuadriculada donde el visitante dibuja su página con lápiz,
   cajas, círculos, líneas y texto. "Ver cómo queda" arma la imagen y me la manda por WhatsApp:
   - en el celular (si el navegador sabe compartir archivos) se abre el menú de compartir con la imagen;
   - en computadora se descarga la imagen y se abre WhatsApp con el mensaje listo para adjuntarla.
   Los trazos se guardan como lista (para deshacer y para redibujar al cambiar de tamaño). */
const NUMERO = '50234405335';
const TINTA = '#2f2f2c', PAPEL = '#f3f0e8', CUADRO = 'rgba(150,170,195,.35)';

export function iniciarLienzo() {
  const caja = document.getElementById('dibuja'); if (!caja) return;
  const cv = caja.querySelector('.lz-canvas'), ctx = cv.getContext('2d'), hoja = caja.querySelector('.lz-hoja');
  const nota = caja.querySelector('.lz-nota'), nombre = caja.querySelector('.lz-nombre');
  let herr = 'lapiz', trazos = [], actual = null, W = 0, H = 0;

  /* el dibujo se guarda en coordenadas de 0 a 1000 de ancho para que no se deforme al cambiar el tamaño */
  const ESC = () => W / 1000;
  const medir = () => {
    const r = hoja.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.width * 0.625;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.style.height = H + 'px';
    ctx.setTransform(d, 0, 0, d, 0, 0); pintar();
  };

  const fondo = (c, w, h) => {
    c.fillStyle = PAPEL; c.fillRect(0, 0, w, h);
    c.strokeStyle = CUADRO; c.lineWidth = 1; c.beginPath();
    const paso = w / 40;
    for (let y = paso; y < h; y += paso) { c.moveTo(0, y); c.lineTo(w, y); }
    c.stroke();
  };
  /* un trazo: lápiz/borrador son listas de puntos; las figuras van de a a b */
  const dibujar = (c, t, k) => {
    c.save(); c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = t.h === 'borrar' ? PAPEL : TINTA; c.fillStyle = TINTA;
    c.lineWidth = (t.h === 'borrar' ? 22 : 2.4) * k;
    const P = p => [p[0] * k, p[1] * k];
    if (t.h === 'lapiz' || t.h === 'borrar') {
      c.beginPath(); t.p.forEach((p, i) => { const [x, y] = P(p); i ? c.lineTo(x, y) : c.moveTo(x, y); });
      if (t.p.length === 1) { const [x, y] = P(t.p[0]); c.lineTo(x + 0.1, y); } c.stroke();
    } else if (t.h === 'caja') { const [x1, y1] = P(t.a), [x2, y2] = P(t.b); c.beginPath(); c.roundRect?.(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1), 6 * k) ?? c.rect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1)); c.stroke(); }
    else if (t.h === 'circulo') { const [x1, y1] = P(t.a), [x2, y2] = P(t.b); c.beginPath(); c.ellipse((x1 + x2) / 2, (y1 + y2) / 2, Math.abs(x2 - x1) / 2, Math.abs(y2 - y1) / 2, 0, 0, Math.PI * 2); c.stroke(); }
    else if (t.h === 'linea') { const [x1, y1] = P(t.a), [x2, y2] = P(t.b); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
    else if (t.h === 'texto') { const [x, y] = P(t.a); c.font = `${26 * k}px 'Covered By Your Grace', cursive`; c.textBaseline = 'middle'; c.fillText(t.txt, x, y); }
    c.restore();
  };
  const pintar = () => {
    fondo(ctx, W, H);
    [...trazos, ...(actual ? [actual] : [])].forEach(t => dibujar(ctx, t, ESC()));
    caja.classList.toggle('con-dibujo', trazos.length > 0 || !!actual);
  };

  const punto = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / ESC(), (e.clientY - r.top) / ESC()]; };
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); const p = punto(e);
    if (herr === 'texto') {
      const txt = prompt('¿Qué texto quieres poner?', ''); if (txt && txt.trim()) { trazos.push({ h: 'texto', a: p, txt: txt.trim().slice(0, 60) }); pintar(); }
      return;
    }
    cv.setPointerCapture(e.pointerId);
    actual = herr === 'lapiz' || herr === 'borrar' ? { h: herr, p: [p] } : { h: herr, a: p, b: p };
    pintar();
  });
  cv.addEventListener('pointermove', e => {
    if (!actual) return; const p = punto(e);
    if (actual.p) actual.p.push(p); else actual.b = p;
    pintar();
  });
  const soltar = () => { if (!actual) return; trazos.push(actual); actual = null; pintar(); };
  cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);

  caja.querySelectorAll('[data-h]').forEach(b => b.addEventListener('click', () => {
    herr = b.dataset.h; caja.querySelectorAll('[data-h]').forEach(o => o.setAttribute('aria-pressed', o === b));
    cv.dataset.h = herr;
  }));
  caja.querySelector('[data-a=deshacer]').addEventListener('click', () => { trazos.pop(); pintar(); });
  caja.querySelector('[data-a=limpiar]').addEventListener('click', () => { if (!trazos.length || confirm('¿Borrar todo el dibujo?')) { trazos = []; pintar(); } });

  /* la imagen que se manda: siempre a 1600 px de ancho, con una firma pequeña abajo */
  const imagen = () => new Promise(res => {
    const w = 1600, h = 1000, c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); fondo(x, w, h); trazos.forEach(t => dibujar(x, t, w / 1000));
    x.font = "22px 'Covered By Your Grace', cursive"; x.fillStyle = '#b5452f'; x.textBaseline = 'bottom';
    x.fillText('Boceto para Gabriel · trikis.nl' + (nombre.value.trim() ? ' · ' + nombre.value.trim().slice(0, 60) : ''), 24, h - 18);
    c.toBlob(res, 'image/png');
  });
  const mensaje = () => `Hola Gabriel, dibujé mi proyecto en tu portafolio${nombre.value.trim() ? ` (${nombre.value.trim()})` : ''}. ¿Cómo quedaría? Te mando el boceto.`;

  caja.querySelector('.lz-ver').addEventListener('click', async () => {
    if (!trazos.length) { nota.textContent = 'Primero dibuja algo en la hoja 🙂'; return; }
    const blob = await imagen(); if (!blob) return;
    const archivo = new File([blob], 'mi-boceto.png', { type: 'image/png' });
    /* celular: compartir la imagen directo (el visitante elige mi chat de WhatsApp) */
    if (navigator.canShare?.({ files: [archivo] }) && matchMedia('(pointer:coarse)').matches) {
      try { await navigator.share({ files: [archivo], text: mensaje() }); nota.textContent = '¡Listo! Elige mi chat (+502 3440 5335) en WhatsApp y envíalo.'; return; }
      catch (err) { if (err.name === 'AbortError') return; }
    }
    /* computadora: se descarga la imagen y se abre WhatsApp con el mensaje */
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = 'mi-boceto.png'; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    window.open(`https://wa.me/${NUMERO}?text=` + encodeURIComponent(mensaje() + ' (La imagen va adjunta.)'), '_blank', 'noopener');
    nota.textContent = 'Se descargó "mi-boceto.png" y se abrió WhatsApp: arrastra la imagen al chat y envíala.';
  });

  medir();
  if ('ResizeObserver' in window) { let ultimo = 0; new ResizeObserver(() => { const w = hoja.getBoundingClientRect().width; if (Math.abs(w - ultimo) > 1) { ultimo = w; medir(); } }).observe(hoja); }
  document.fonts?.ready.then(pintar);
}
