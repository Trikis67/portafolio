/* El perro del logo como escultura de metal (sección Sobre mí).
   La silueta sale del mismo logo.png (trazada y simplificada a pocos vértices: forma-perro.json), así conserva
   su estilo geométrico. Se extruye con bisel en tres capas (base, cuerpo y un realce más fino) para que cada canto
   atrape la luz. Toma el metal de la paleta, le pasa la misma luz que a la medalla y se inclina hacia el cursor.
   Se carga solo cuando la sección se acerca a la pantalla. */
import forma from './forma-perro.json';

export async function iniciarPerro() {
  const caja = document.getElementById('escultura');
  if (!caja || !window.WebGLRenderingContext) return;
  const LITE = !!window.LITE, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const [THREE, { RoomEnvironment }] = await Promise.all([import('three'), import('three/examples/jsm/environments/RoomEnvironment.js')]);
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

  const R = new THREE.WebGLRenderer({ antialias: !LITE, alpha: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, LITE ? 1 : 2));
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.outputColorSpace = THREE.SRGBColorSpace;
  caja.append(R.domElement);
  const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  /* estudio con paneles de luz largos (como la gota) para que el cromo tenga reflejos con forma */
  const estudio = new RoomEnvironment();
  const panel = (x, y, z, w, h, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); estudio.add(m); };
  panel(-6, 5, 4, 2, 9, 14); panel(7, -2, 3, 1.2, 10, 8); panel(0, 9, -2, 12, 1, 4);
  const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(estudio, 0.03).texture; S.environmentIntensity = 0.6; pm.dispose();
  const clave = new THREE.DirectionalLight(0xffffff, 2.4); clave.position.set(-3, 4, 5); S.add(clave);
  const contra = new THREE.DirectionalLight(0xffffff, 3.2); contra.position.set(4, 2, -4); S.add(contra);
  const barrido = new THREE.DirectionalLight(0xffffff, 0); S.add(barrido);

  /* ---------- la forma ---------- */
  const v2 = ([x, y]) => new THREE.Vector2(x, y);
  const silueta = new THREE.Shape(forma.exterior.map(v2));
  forma.huecos.forEach(h => silueta.holes.push(new THREE.Path(h.map(v2))));
  const capa = (prof, bisel) => {
    const g = new THREE.ExtrudeGeometry(silueta, { depth: prof, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel * 0.8, bevelSegments: LITE ? 1 : 3, curveSegments: 4 });
    g.computeVertexNormals(); return g;
  };
  const metal = new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.09, clearcoat: LITE ? 0 : 0.8, clearcoatRoughness: 0.08 });
  const oscuro = new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.45 });
  const escultura = new THREE.Group(), cuerpo = new THREE.Group(); escultura.add(cuerpo); S.add(escultura);
  /* base oscura un poco más grande (da sombra y contorno), cuerpo pulido y un realce fino al frente */
  const base = new THREE.Mesh(capa(0.08, 0.03), oscuro); base.scale.set(1.025, 1.025, 1); base.position.z = -0.12;
  const principal = new THREE.Mesh(capa(0.16, 0.035), metal);
  const realce = new THREE.Mesh(capa(0.02, 0.012), metal); realce.scale.set(0.985, 0.985, 1); realce.position.z = 0.19;
  cuerpo.add(base, principal, realce);
  /* centrar la figura */
  const caja3 = new THREE.Box3().setFromObject(cuerpo), centro = caja3.getCenter(new THREE.Vector3());
  cuerpo.position.sub(centro);
  /* pedestal: un disco de piedra oscura con canto de metal */
  const pedestal = new THREE.Group();
  const piedra = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.16, LITE ? 32 : 64), new THREE.MeshPhysicalMaterial({ color: 0x050805, roughness: 0.6, metalness: 0.1, envMapIntensity: 0.25, clearcoat: 0.25, clearcoatRoughness: 0.4, envMapIntensity: 0.35 }));
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.012, 8, LITE ? 48 : 96), metal); aro.rotation.x = Math.PI / 2; aro.position.y = 0.08;
  /* sombra suave sobre el pedestal (un disco con degradado radial) */
  const sombraTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.75)'); r.addColorStop(0.55, 'rgba(0,0,0,.35)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const sombra = new THREE.Mesh(new THREE.CircleGeometry(0.5, 48), new THREE.MeshBasicMaterial({ map: sombraTex, transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.082;
  /* charco de mercurio sobre el pedestal: el perro se refleja y al tocarlo salen ondas */
  const charco = new THREE.Mesh(new THREE.CircleGeometry(0.56, LITE ? 48 : 96), new THREE.MeshPhysicalMaterial({ color: 0xd8dcd4, metalness: 1, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.05 }));
  charco.rotation.x = -Math.PI / 2; charco.position.y = 0.081;
  const ondaMat = new THREE.MeshBasicMaterial({ color: 0xb9e0a8, transparent: true, opacity: 0, depthWrite: false });
  const ondas = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.98, 1, 64), ondaMat.clone()); m.rotation.x = -Math.PI / 2; m.position.y = 0.084; return m; });
  pedestal.add(piedra, aro, charco, sombra, ...ondas);
  /* el pedestal justo debajo de la figura (antes flotaba con un hueco grande) */
  const altoFigura = caja3.getSize(new THREE.Vector3()).y;
  pedestal.position.y = -altoFigura / 2 - 0.16; S.add(pedestal);

  const aplicarPaleta = () => {
    metal.color.set(css('--metal') || '#deaa52'); oscuro.color.set(css('--metal-osc') || '#4a3216');
    const luz = css('--luz') || '#ffe2b0', luz2 = css('--luz2') || '#ffb45a';
    clave.color.set(luz); barrido.color.set(luz);
    contra.color.set(css('--vivo') || luz2); contra.intensity = 4.2;   /* contraluz verde: perfila los cantos con el tono de la página */
  };
  aplicarPaleta(); addEventListener('paleta', aplicarPaleta);

  const medir = () => {
    const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return;
    R.setSize(w, h, false); C.aspect = w / h;
    const mitad = 1.38 / Math.min(1, C.aspect); C.position.set(0, 0.05, mitad / Math.tan(THREE.MathUtils.degToRad(C.fov / 2)));
    C.lookAt(0, -0.22, 0); C.updateProjectionMatrix();
  };
  medir(); addEventListener('resize', medir);

  /* ---------- movimiento ---------- */
  let mx = 0, my = 0, visible = false, activo = !document.hidden, ultimo = 0, rx = 0, ry = 0, entrada = 0, giro = 0, giroObj = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  let tOnda = -9;
  R.domElement.addEventListener('pointerdown', () => { giroObj += Math.PI * 2; tOnda = performance.now() / 1000; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(caja);
  document.addEventListener('visibilitychange', () => { activo = !document.hidden; });
  const salida = x => 1 - Math.pow(1 - x, 3);
  /* al pasar por la sección, el perro gira despacio "siguiéndote" con la mirada (scroll suavizado) */
  let scrollK = 0.5, scrollS = 0.5;
  const medirScroll = () => { const r = caja.getBoundingClientRect(); scrollK = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height))); };
  addEventListener('scroll', medirScroll, { passive: true }); medirScroll();
  const pose = (s, k) => {
    giro += (giroObj - giro) * 0.06;
    scrollS += (scrollK - scrollS) * 0.08;
    const porScroll = quieto ? 0 : (scrollS - 0.5) * 1.5;
    const ty = (quieto ? -0.45 : -0.45 + mx * 0.35 + Math.sin(s * 0.45) * 0.12) + giro + porScroll, tx = quieto ? 0.05 : my * 0.2 + 0.05;
    rx += (tx - rx) * 0.06; ry += (ty - ry) * 0.06;
    /* al aparecer: sube girando desde el pedestal */
    escultura.rotation.set(rx, ry + (1 - salida(k)) * Math.PI * 1.5, 0);
    escultura.position.y = (quieto ? 0 : Math.sin(s * 0.9) * 0.03) - (1 - salida(k)) * 0.6;
    escultura.scale.setScalar(0.7 + 0.3 * salida(k));
    /* la luz que barre, desfasada de la medalla para que no destellen a la vez */
    const c = quieto ? 0.4 : (((s + 3.2) % 6.5) / 1.6), a = -1.2 + Math.min(1, c) * 2.4;
    barrido.position.set(Math.sin(a) * 6, 2 - Math.min(1, c) * 2.2, Math.cos(a) * 3.5);
    barrido.intensity = c < 1 ? Math.sin(c * Math.PI) * 8 : 0;
    /* ondas en el charco: una lenta siempre, y tres rápidas al tocar */
    ondas.forEach((o, i) => { const d = s - tOnda - i * 0.18, lenta = ((s * 0.35 + i / 3) % 1); const k2 = d > 0 && d < 1.4 ? d / 1.4 : -1;
      const e = k2 >= 0 ? 0.05 + k2 * 0.5 : 0.1 + lenta * 0.45; o.scale.setScalar(e); o.material.opacity = k2 >= 0 ? 0.55 * (1 - k2) : (quieto ? 0 : 0.12 * Math.sin(lenta * Math.PI)); });
  };
  const cuadro = t => {
    requestAnimationFrame(cuadro);
    if (!visible || !activo) { ultimo = t; return; }
    if (LITE && t - ultimo < 33) return;
    const dt = Math.min(0.05, (t - ultimo) / 1000 || 0.016); ultimo = t;
    entrada = Math.min(1, entrada + dt / 1.4);
    pose(t / 1000, quieto ? 1 : entrada); R.render(S, C);
  };
  try { await R.compileAsync(S, C); } catch { R.compile(S, C); }
  requestAnimationFrame(t => { ultimo = t; requestAnimationFrame(cuadro); caja.classList.add('con-3d'); });

  /* para generar el logo (solo con ?debug3d): foto del perro sin pedestal, con fondo transparente */
  if (new URLSearchParams(location.search).has('debug3d')) window.__perroFoto = (px = 512, giroY = -0.42) => {
    pedestal.visible = false; const w0 = caja.clientWidth, h0 = caja.clientHeight;
    R.setPixelRatio(1); R.setSize(px, px, false); C.aspect = 1; C.position.set(0, 0, 1.35 / Math.tan(THREE.MathUtils.degToRad(C.fov / 2))); C.lookAt(0, 0, 0); C.updateProjectionMatrix();
    escultura.rotation.set(0.04, giroY, 0); escultura.position.set(0, 0, 0); escultura.scale.setScalar(1); barrido.intensity = 3; barrido.position.set(-3, 3, 4);
    R.render(S, C); const url = R.domElement.toDataURL('image/png');
    pedestal.visible = true; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(w0, h0, false); medir(); return url;
  };
}
