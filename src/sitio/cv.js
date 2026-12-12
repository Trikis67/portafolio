/* El CV se ve dentro de la página: cualquier enlace al PDF abre un visor (las páginas se dibujan con pdf.js,
   así funciona igual en computadora, Android y iPhone). Se cierra con Esc, con la X o tocando fuera.
   Dentro hay botón para descargarlo. pdf.js se descarga solo la primera vez que alguien abre el CV. */
const PDF = '/Gabriel-Solis-CV.pdf';
let dlg, hojas, cargado = null;

function crear() {
  dlg = document.createElement('dialog'); dlg.className = 'cv-visor'; dlg.setAttribute('aria-label', 'Currículum de Gabriel Solís');
  dlg.innerHTML = `<div class="cv-barra"><b>Currículum</b><span class="cv-acc">
      <a class="boton chico" href="${PDF}" download="Gabriel-Solis-CV.pdf">Descargar PDF</a>
      <button class="cv-cerrar" type="button" aria-label="Cerrar">×</button></span></div>
    <div class="cv-hojas"><p class="cv-carga">Cargando el CV…</p></div>`;
  document.body.append(dlg);
  hojas = dlg.querySelector('.cv-hojas');
  dlg.querySelector('.cv-cerrar').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
}

async function dibujar() {
  const [pdfjs, { default: worker }] = await Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker;
  const doc = await pdfjs.getDocument({ url: PDF }).promise;
  const ancho = Math.min(900, hojas.clientWidth - 32), dpr = Math.min(devicePixelRatio || 1, 2);
  hojas.textContent = '';
  for (let n = 1; n <= doc.numPages; n++) {
    const pag = await doc.getPage(n), base = pag.getViewport({ scale: 1 });
    const vp = pag.getViewport({ scale: (ancho / base.width) * dpr });
    const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
    c.style.width = ancho + 'px'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Página ${n} del CV`);
    hojas.append(c);
    await pag.render({ canvasContext: c.getContext('2d'), viewport: vp, canvas: c }).promise;
  }
}

export function iniciarCV() {
  document.addEventListener('click', e => {
    const a = e.target.closest?.(`a[href="${PDF}"]`);
    if (!a || a.hasAttribute('download') || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (!dlg) crear();
    dlg.showModal();
    cargado ??= dibujar().catch(err => { console.warn("CV:", err); cargado = null; hojas.innerHTML = `<p class="cv-carga">No se pudo mostrar aquí. <a href="${PDF}" download>Descárgalo</a>.</p>`; });
  });
}
