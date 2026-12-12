/* La medalla de la portada: el logo convertido en una moneda de metal con el perro en relieve.
   El relieve, el color y el brillo salen del mismo logo.png (se lee en un canvas): lo oscuro sube y se oscurece,
   lo claro queda como metal pulido. Los colores del metal y de las luces vienen de la paleta (variables CSS
   --metal, --metal-osc, --luz y --luz2), así que cambian al cambiar de paleta.
   Luces: una clave suave, un contraluz y una luz que barre la cara cada pocos segundos; cuando pasa, se enciende
   un destello en el canto. Alrededor flota polvo brillante. Sigue al cursor, gira al bajar y da la vuelta con un clic. */
export async function iniciarMedalla() {
  const caja = document.getElementById('escena');
  if (!caja || !window.WebGLRenderingContext) return;
  /* sin tarjeta de video (WebGL por software: SwiftShader, llvmpipe…) cada cuadro lo paga el procesador: modo ligero */
  let sinGpu = false;
  try { const gl = document.createElement('canvas').getContext('webgl'), e = gl && gl.getExtension('WEBGL_debug_renderer_info');
    sinGpu = !gl || /swiftshader|llvmpipe|software|basic render/i.test(e ? String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)) : '');
    gl?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { }
  if (sinGpu && !window.FORZAR_FULL) { window.LITE = true; document.documentElement.classList.add('lite'); }
  const LITE = !!window.LITE, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const [THREE, { RoomEnvironment }] = await Promise.all([import('three'), import('three/examples/jsm/environments/RoomEnvironment.js')]);
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  /* color de la paleta en sRGB (0-255), tal cual se pinta en el canvas de la textura */
  const rgb = h => { const x = new THREE.Color(h || '#ffffff').getHexString(); return [0, 2, 4].map(i => parseInt(x.slice(i, i + 2), 16)); };

  /* ---------- texturas a partir del logo ---------- */
  const logo = await new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = '/logo.png'; });
  const ceder = () => new Promise(r => setTimeout(r, 0));   /* deja respirar al navegador entre pasos pesados */
  const N = LITE || window.TOUCH ? 384 : 512;
  const lienzo = (f) => { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); f(g); return c; };
  const base = lienzo(g => g.drawImage(logo, 0, 0, N, N)).getContext('2d').getImageData(0, 0, N, N).data;
  const alto = new Float32Array(N * N);
  const liso = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < N * N; i++) {
    const lum = (0.299 * base[i * 4] + 0.587 * base[i * 4 + 1] + 0.114 * base[i * 4 + 2]) / 255;
    alto[i] = liso(0.62, 0.3, lum) * base[i * 4 + 3] / 255;   /* oscuro = arriba */
  }
  await ceder();
  const relieve = lienzo(g => {
    const im = g.createImageData(N, N);
    for (let i = 0; i < N * N; i++) { const v = alto[i] * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); g.filter = `blur(${N / 256}px)`; g.drawImage(g.canvas, 0, 0);
  });
  /* color: metal pulido en el fondo, tono oscuro en el relieve, con la textura gastada del logo encima */
  await ceder();
  const colorLienzo = document.createElement('canvas'); colorLienzo.width = colorLienzo.height = N;
  const pintarColor = (claro, oscuro) => {
    const g = colorLienzo.getContext('2d'), im = g.createImageData(N, N);
    for (let i = 0; i < N * N; i++) {
      const h = alto[i], lum = (base[i * 4] + base[i * 4 + 1] + base[i * 4 + 2]) / 765, k = 0.82 + 0.18 * lum;
      for (let c = 0; c < 3; c++) im.data[i * 4 + c] = (claro[c] + (oscuro[c] - claro[c]) * h * 0.8) * k;
      im.data[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  };
  await ceder();
  const rugo = lienzo(g => {
    const im = g.createImageData(N, N);
    for (let i = 0; i < N * N; i++) { im.data[i * 4 + 1] = (0.3 + alto[i] * 0.3) * 255; im.data[i * 4 + 2] = 255; im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
  });
  const tex = (c, srgb) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const mascara = lienzo(g => { g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.fillStyle = '#fff'; g.beginPath(); g.arc(N / 2, N / 2, N * 0.47, 0, Math.PI * 2); g.fill(); });
  /* reflejo del canto: un brillo alargado y suave, como la luz que corre por el borde de una moneda
     (antes era un destello en cruz, que se veía como efecto de foto de archivo); y punto suave para el polvo */
  const destelloTex = (() => {
    const c = document.createElement('canvas'), n = 128; c.width = c.height = n; const g = c.getContext('2d');
    g.translate(n / 2, n / 2); g.scale(1, 0.16);
    const rad = g.createRadialGradient(0, 0, 0, 0, 0, n / 2); rad.addColorStop(0, 'rgba(255,255,255,1)'); rad.addColorStop(0.35, 'rgba(255,255,255,.5)'); rad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rad; g.beginPath(); g.arc(0, 0, n / 2, 0, Math.PI * 2); g.fill();
    return new THREE.CanvasTexture(c);
  })();
  const puntoTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();

  /* ---------- escena ---------- */
  await ceder();
  const R = new THREE.WebGLRenderer({ antialias: !LITE, alpha: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, LITE ? 1 : 2));
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.outputColorSpace = THREE.SRGBColorSpace;
  caja.append(R.domElement);
  const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; S.environmentIntensity = 0.7; pm.dispose();
  const clave = new THREE.DirectionalLight(0xffffff, 2.6); clave.position.set(-3, 4, 5); S.add(clave);
  const contra = new THREE.DirectionalLight(0xffffff, 3.4); contra.position.set(4, 1, -3); S.add(contra);
  const relleno = new THREE.DirectionalLight(0x8fa6ff, 0.3); relleno.position.set(2, -3, 4); S.add(relleno);
  /* la luz que barre: muy intensa y casi rasante, para que el reflejo se vea nítido al cruzar la cara */
  const barrido = new THREE.DirectionalLight(0xffffff, 0); S.add(barrido);

  const medalla = new THREE.Group(); S.add(medalla);
  const metal = new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.2, clearcoat: LITE ? 0 : 0.45, clearcoatRoughness: 0.18 });
  const perfil = [[0, -0.08], [0.95, -0.08], [1, -0.05], [1, 0.05], [0.95, 0.085], [0.925, 0.085], [0.915, 0.06], [0, 0.06]].map(([x, y]) => new THREE.Vector2(x, y));
  const cuerpo = new THREE.Mesh(new THREE.LatheGeometry(perfil, LITE ? 64 : 128), metal); cuerpo.rotation.x = Math.PI / 2; medalla.add(cuerpo);
  if (!LITE) {
    const n = 140, est = new THREE.InstancedMesh(new THREE.BoxGeometry(0.014, 0.012, 0.09), metal, n), m = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; m.position.set(Math.cos(a) * 1.002, Math.sin(a) * 1.002, 0); m.rotation.z = a; m.updateMatrix(); est.setMatrixAt(i, m.matrix); }
    medalla.add(est);
  }
  const colorMapa = tex(colorLienzo, true);
  await ceder();
  const seg = LITE ? 160 : window.TOUCH ? 220 : 300;
  const caraMat = new THREE.MeshPhysicalMaterial({
    map: colorMapa, roughnessMap: tex(rugo), metalnessMap: tex(rugo), metalness: 1, roughness: 1,
    displacementMap: tex(relieve), displacementScale: 0.05, bumpMap: tex(relieve), bumpScale: 1.4,
    alphaMap: tex(mascara), alphaTest: 0.5, clearcoat: LITE ? 0 : 0.3, clearcoatRoughness: 0.22,
  });
  const caraGeo = new THREE.PlaneGeometry(1.95, 1.95, seg, seg);
  const frente = new THREE.Mesh(caraGeo, caraMat); frente.position.z = 0.061; medalla.add(frente);

  /* reverso propio: roseta de billete grabada, leyenda alrededor y "TRIKIS 2026" al centro (se ve al girarla con el scroll) */
  await ceder();
  const reverso = lienzo(g => {
    const c = N / 2; g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.strokeStyle = '#fff'; g.fillStyle = '#fff';
    g.lineWidth = N / 420;
    for (const signo of [1, -1]) for (let j = 0; j < 12; j++) {
      const r0 = N * (0.13 + j * 0.016), fase = j * 0.5 * signo; g.beginPath();
      for (let i = 0; i <= 360; i++) { const t = i / 360 * Math.PI * 2, r = r0 + N * 0.022 * Math.sin(14 * t + fase); g[i ? 'lineTo' : 'moveTo'](c + r * Math.cos(t), c + r * Math.sin(t)); }
      g.stroke();
    }
    g.lineWidth = N / 160; for (const r of [0.355, 0.44]) { g.beginPath(); g.arc(c, c, N * r, 0, Math.PI * 2); g.stroke(); }
    const leyenda = 'GABRIEL SOLÍS · TRIKIS · GUATEMALA · ', paso = Math.PI * 2 / leyenda.length;
    g.font = `600 ${Math.round(N * 0.046)}px Fraunces, Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    [...leyenda].forEach((ch, i) => { const a = i * paso - Math.PI / 2; g.save(); g.translate(c + Math.cos(a) * N * 0.398, c + Math.sin(a) * N * 0.398); g.rotate(a + Math.PI / 2); g.fillText(ch, 0, 0); g.restore(); });
    g.fillStyle = '#000'; g.beginPath(); g.arc(c, c, N * 0.12, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff';
    g.font = `400 ${Math.round(N * 0.07)}px Fraunces, Georgia, serif`; g.fillText('TRIKIS', c, c - N * 0.018);
    g.font = `600 ${Math.round(N * 0.038)}px Fraunces, Georgia, serif`; g.fillText('2026', c, c + N * 0.05);
    g.filter = `blur(${N / 400}px)`; g.drawImage(g.canvas, 0, 0);
  });
  const rugoRev = lienzo(g => { g.drawImage(reverso, 0, 0); const im = g.getImageData(0, 0, N, N); for (let i = 0; i < N * N; i++) { const h = im.data[i * 4] / 255; im.data[i * 4] = 0; im.data[i * 4 + 1] = (0.42 - h * 0.26) * 255; im.data[i * 4 + 2] = 255; } g.putImageData(im, 0, 0); });
  const reversoMat = new THREE.MeshPhysicalMaterial({
    metalness: 1, roughness: 1, roughnessMap: tex(rugoRev), displacementMap: tex(reverso), displacementScale: 0.03, bumpMap: tex(reverso), bumpScale: 1.1,
    alphaMap: tex(mascara), alphaTest: 0.5, clearcoat: LITE ? 0 : 0.3, clearcoatRoughness: 0.22,
  });
  const atras = new THREE.Mesh(caraGeo, reversoMat); atras.position.z = -0.081; atras.rotation.y = Math.PI; medalla.add(atras);

  /* destello del canto: vive en el borde de la medalla, en el ángulo por donde entra la luz del barrido */
  const destello = new THREE.Sprite(new THREE.SpriteMaterial({ map: destelloTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
  destello.scale.setScalar(0.9); S.add(destello);

  /* polvo brillante */
  const NP = LITE ? 40 : 140, pos = new Float32Array(NP * 3), fase = new Float32Array(NP);
  for (let i = 0; i < NP; i++) { const r = 1.35 + Math.random() * 1.3, a = Math.random() * Math.PI * 2, y = (Math.random() - 0.5) * 2.6; pos.set([Math.cos(a) * r, y, Math.sin(a) * r * 0.6 - 0.3], i * 3); fase[i] = Math.random() * 6.28; }
  const polvoGeo = new THREE.BufferGeometry(); polvoGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const polvo = new THREE.Points(polvoGeo, new THREE.PointsMaterial({ map: puntoTex, size: 0.045, sizeAttenuation: true, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
  S.add(polvo);

  /* ---------- paleta: colores del metal y de las luces ---------- */
  const aplicarPaleta = () => {
    const claro = css('--metal') || '#deaa52', oscuro = css('--metal-osc') || '#4a3216';
    pintarColor(rgb(claro), rgb(oscuro)); colorMapa.needsUpdate = true;
    metal.color.set(claro); reversoMat.color.set(claro);
    const luz = css('--luz') || '#ffe2b0', luz2 = css('--luz2') || '#ffb45a';
    clave.color.set(luz); contra.color.set(luz2); barrido.color.set(luz);
    destello.material.color.set(luz); polvo.material.color.set(luz2);
  };
  await ceder(); aplicarPaleta(); addEventListener('paleta', aplicarPaleta);

  /* ---------- tamaño y encuadre ---------- */
  const medir = () => {
    const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return;
    R.setSize(w, h, false); C.aspect = w / h;
    const ocupa = 0.66, mitad = (1 / ocupa) / Math.min(1, C.aspect);
    C.position.z = mitad / Math.tan(THREE.MathUtils.degToRad(C.fov / 2));
    C.updateProjectionMatrix();
  };
  medir(); addEventListener('resize', medir);

  /* ---------- movimiento ---------- */
  let mx = 0, my = 0, giro = 0, giroObj = 0, prog = 0, progS = 0, visible = true, activo = !document.hidden, flash = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  addEventListener('scroll', () => { prog = Math.min(1, scrollY / Math.max(1, caja.parentElement.offsetHeight)); }, { passive: true });
  /* arrastrar: la moneda gira hacia donde la lleves (x, -x, y, -y) y al soltarla sigue con inercia.
     Un toque sin arrastrar la hace dar la vuelta completa, como antes. En pantallas táctiles el
     arrastre vertical sigue moviendo la página (solo se gira de lado), para no atrapar el scroll. */
  let ax = 0, ay = 0, vx = 0, vy = 0, arrastra = false, px = 0, py = 0, movido = 0;
  const lienzoM = R.domElement, tactil = matchMedia('(pointer:coarse)').matches;
  lienzoM.style.touchAction = tactil ? 'pan-y' : 'none'; lienzoM.classList.add('arrastrable');
  lienzoM.addEventListener('pointerdown', e => { arrastra = true; px = e.clientX; py = e.clientY; movido = 0; vx = vy = 0; lienzoM.setPointerCapture?.(e.pointerId); lienzoM.classList.add('agarrada'); });
  lienzoM.addEventListener('pointermove', e => {
    if (!arrastra) return;
    const dx = e.clientX - px, dy = tactil ? 0 : e.clientY - py; px = e.clientX; py = e.clientY; movido += Math.abs(dx) + Math.abs(dy);
    vy = dx * 0.011; vx = dy * 0.011; ay += vy; ax += vx;
  });
  const soltar = () => {
    if (!arrastra) return; arrastra = false; lienzoM.classList.remove('agarrada');
    if (movido < 6) { giroObj += Math.PI * 2; flash = 1; caja.classList.add('toque'); setTimeout(() => caja.classList.remove('toque'), 600); }
  };
  lienzoM.addEventListener('pointerup', soltar); lienzoM.addEventListener('pointercancel', soltar);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(caja);
  document.addEventListener('visibilitychange', () => { activo = !document.hidden; });

  const v = new THREE.Vector3();
  let ultimo = 0, rx = 0, ry = -0.35, intro = 0, aterrizo = quieto;
  /* entrada: cae desde arriba girando y rebota (curva de rebote clásica); al primer toque, destello y onda */
  const rebote = x => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375; return n * (x -= 2.625 / d) * x + 0.984375; };
  const salida = x => 1 - Math.pow(1 - x, 3);
  const CICLO = 6.5;   /* segundos entre barridos */
  const cuadro = (t) => {
    requestAnimationFrame(cuadro);
    if (!visible || !activo) { ultimo = t; return; }
    if (LITE && t - ultimo < 33) return;
    const s = t / 1000, dt = Math.min(0.05, (t - ultimo) / 1000 || 0.016); ultimo = t;
    const vaiven = quieto ? 0 : Math.sin(s * 0.5) * 0.18;
    giro += (giroObj - giro) * Math.min(1, dt * 3.2);
    /* al bajar, la moneda gira suave hasta mostrar el reverso grabado (scroll suavizado) */
    progS += (prog - progS) * 0.08;
    const voltea = quieto ? 0 : (k => k * k * (3 - 2 * k))(Math.min(1, Math.max(0, (progS - 0.05) / 0.6))) * Math.PI;
    /* inercia del arrastre: sigue girando y frena poco a poco */
    if (!arrastra) { ax += vx; ay += vy; vx *= 0.93; vy *= 0.93; }
    const tx = (quieto ? 0 : my * 0.28) + progS * 0.35 + ax, ty = (quieto ? -0.35 : mx * 0.45 - 0.35 + vaiven) + giro + voltea + ay;
    const suave = arrastra ? 0.3 : 0.08;
    rx += (tx - rx) * suave; ry += (ty - ry) * suave;
    intro += dt;   /* avanza por cuadros dibujados: si un cuadro se atrasa, la caída no se salta */
    const ki = quieto ? 1 : Math.min(1, intro / 1.7), arriba = 1 - rebote(ki), vuelta = (1 - salida(ki)) * Math.PI * 3;
    if (!aterrizo && ki >= 0.364) { aterrizo = true; flash = 1; caja.classList.add('aterriza'); setTimeout(() => caja.classList.remove('aterriza'), 900); }
    medalla.rotation.set(rx + arriba * 0.5, ry + vuelta, 0);
    medalla.position.y = (quieto ? 0 : Math.sin(s * 0.8) * 0.05) + prog * 0.6 + arriba * 3.4;
    medalla.scale.setScalar(0.86 + 0.14 * salida(ki));

    /* barrido: la luz cruza de izquierda a derecha en ~1,6 s y descansa el resto del ciclo */
    const k = quieto ? 0.35 : ((s % CICLO) / 1.6), activoB = k < 1;
    const a = -1.2 + Math.min(1, k) * 2.4;
    barrido.position.set(Math.sin(a) * 6, 2.2 - Math.min(1, k) * 2.4, Math.cos(a) * 3.2);
    const intens = activoB ? Math.sin(Math.min(1, k) * Math.PI) : 0;
    barrido.intensity = intens * 9 + flash * 6;
    /* destello en el canto, del lado por donde va la luz */
    const ang = Math.PI * 0.75 - Math.min(1, k) * Math.PI * 0.5;
    v.set(Math.cos(ang) * 1.0, Math.sin(ang) * 1.0, 0.08); medalla.localToWorld(v); destello.position.copy(v);
    destello.material.opacity = Math.max(0, intens - 0.35) * 1.5 + flash * 0.9;
    /* el reflejo va tangente al borde (perpendicular al radio) y se estira mientras pasa la luz */
    destello.material.rotation = ang + Math.PI / 2; destello.scale.set(0.55 + intens * 0.5 + flash * 0.4, 0.55 + intens * 0.5 + flash * 0.4, 1);
    flash = Math.max(0, flash - dt * 1.8);

    /* polvo: gira despacio y titila */
    if (!quieto) { polvo.rotation.y = s * 0.04 + flash * 0.3; polvo.material.opacity = 0.5 + Math.sin(s * 1.3) * 0.15 + intens * 0.35 + flash * 0.5; polvo.scale.setScalar(1 + flash * 0.25); }
    R.render(S, C);
  };
  /* preparar los shaders antes de mostrarla, para que la caída se vea completa desde el primer cuadro */
  medalla.position.y = 3.4;
  try { await R.compileAsync(S, C); } catch { R.compile(S, C); }
  R.render(S, C);
  requestAnimationFrame(t => { ultimo = t; requestAnimationFrame(cuadro); caja.classList.add('con-3d'); });
}
