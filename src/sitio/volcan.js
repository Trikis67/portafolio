/* Volcán de cromo (sección Sobre mí): un volcán de Guatemala esculpido en metal sobre un charco de mercurio.
   El cono sale de un perfil girado (LatheGeometry) con barrancos tallados por ruido, cráter hundido y bisel.
   Escupe gotitas de mercurio de vez en cuando; al tocarlo hace erupción. Se inclina hacia el cursor.
   Se carga solo cuando la sección se acerca a la pantalla. */
export async function iniciarVolcan() {
  const caja = document.getElementById('escultura');
  if (!caja || !window.WebGLRenderingContext) return;
  const LITE = !!window.LITE, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const [THREE, { RoomEnvironment }] = await Promise.all([import('three'), import('three/examples/jsm/environments/RoomEnvironment.js')]);
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

  const R = new THREE.WebGLRenderer({ antialias: !LITE, alpha: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, LITE ? 1 : 2));
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0; R.outputColorSpace = THREE.SRGBColorSpace;
  caja.append(R.domElement);
  const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  /* estudio con paneles de luz largos, como la gota, para que el cromo tenga reflejos con forma */
  const estudio = new RoomEnvironment();
  const panel = (x, y, z, w, h, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); estudio.add(m); };
  panel(-6, 5, 4, 2, 9, 14); panel(7, -2, 3, 1.2, 10, 8); panel(0, 9, -2, 12, 1, 4);
  const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(estudio, 0.03).texture; S.environmentIntensity = 0.7; pm.dispose();
  const clave = new THREE.DirectionalLight(0xffffff, 1.6); clave.position.set(-3, 4, 5); S.add(clave);
  const contra = new THREE.DirectionalLight(css('--vivo') || '#7cb85a', 4); contra.position.set(4, 2, -4); S.add(contra);

  /* ---------- el volcán ---------- */
  const perfil = [[1.02, 0], [1, 0.05], [0.9, 0.16], [0.74, 0.34], [0.56, 0.56], [0.4, 0.78], [0.28, 0.94], [0.22, 1.02], [0.2, 1.05], [0.17, 1.04], [0.12, 0.96], [0.04, 0.92], [0, 0.92]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(perfil, LITE ? 96 : 192);
  const p = geo.attributes.position, v = new THREE.Vector3();
  const ruido = (a, y) => Math.sin(a * 7 + y * 4.1) * 0.5 + Math.sin(a * 13 - y * 6.3 + 1.7) * 0.3 + Math.sin(a * 23 + y * 9) * 0.2;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const r = Math.hypot(v.x, v.z); if (r < 1e-4) continue;
    const a = Math.atan2(v.z, v.x), ladera = Math.max(0, Math.min(1, (1.0 - v.y) / 1.0)) * Math.min(1, r / 0.22);
    /* barrancos: surcos que bajan del cráter y se abren hacia la base */
    const surco = Math.pow(Math.abs(Math.sin(a * 6 + v.y * 1.6 + Math.sin(a * 2) * 0.8)), 6);
    const k = 1 - 0.07 * surco * ladera + 0.035 * ruido(a, v.y) * ladera;
    p.setXYZ(i, v.x * k, v.y + 0.02 * ruido(a * 1.3, v.y * 2) * ladera, v.z * k);
  }
  geo.computeVertexNormals();
  const metal = new THREE.MeshPhysicalMaterial({ color: css('--m2') || '#bcc1b6', metalness: 1, roughness: 0.12, clearcoat: LITE ? 0 : 0.7, clearcoatRoughness: 0.1 });
  const volcan = new THREE.Mesh(geo, metal);
  /* el cráter por dentro: mercurio que hierve */
  const UC = { uT: { value: 0 } };
  const lava = new THREE.Mesh(new THREE.CircleGeometry(0.15, 48), new THREE.MeshPhysicalMaterial({ color: 0xe4e7df, metalness: 1, roughness: 0.03, clearcoat: 1 }));
  lava.rotation.x = -Math.PI / 2; lava.position.y = 0.95;
  lava.material.onBeforeCompile = sh => { Object.assign(sh.uniforms, UC); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', 'vec3 transformed=position; float d=length(position.xy); transformed.z+=sin(d*60.-uT*5.)*.006*(1.-d/.15);'); };
  const figura = new THREE.Group(); figura.add(volcan, lava);
  /* el charco donde se asienta: espejo de mercurio con un aro fino */
  const charco = new THREE.Mesh(new THREE.CircleGeometry(1.35, LITE ? 64 : 128), new THREE.MeshStandardMaterial({ color: 0x0c100b, metalness: 1, roughness: 0.14, envMapIntensity: 0.3 }));
  charco.rotation.x = -Math.PI / 2; charco.position.y = -0.002;
  const aro = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.012, 8, 128), metal); aro.rotation.x = Math.PI / 2;
  const ondaMat = new THREE.MeshBasicMaterial({ color: 0xb9e0a8, transparent: true, opacity: 0, depthWrite: false });
  const ondas = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 96), ondaMat.clone()); m.rotation.x = -Math.PI / 2; m.position.y = 0.003; return m; });
  const escena = new THREE.Group(); escena.add(figura, charco, aro, ...ondas); S.add(escena);
  escena.position.y = -0.55;

  /* gotitas de mercurio que salen del cráter */
  const gotitaMat = new THREE.MeshPhysicalMaterial({ color: 0xeef0ea, metalness: 1, roughness: 0.04, clearcoat: 1 });
  const geoG = new THREE.SphereGeometry(1, 20, 14);
  const gotas = [...Array(LITE ? 14 : 28)].map(() => { const m = new THREE.Mesh(geoG, gotitaMat); m.visible = false; escena.add(m); return { m, v: new THREE.Vector3(), r: 0, vivo: false }; });
  const lanzar = (n, fuerza) => {
    let k = 0;
    for (const g of gotas) {
      if (g.vivo || k >= n) continue; k++;
      const a = Math.random() * Math.PI * 2, s = (0.25 + Math.random() * 0.55) * fuerza;
      g.v.set(Math.cos(a) * s, (1.3 + Math.random() * 1.1) * fuerza, Math.sin(a) * s);
      g.r = 0.018 + Math.random() * 0.03; g.m.position.set(Math.cos(a) * 0.05, 1.0, Math.sin(a) * 0.05); g.m.scale.setScalar(g.r); g.m.visible = g.vivo = true;
    }
  };
  /* altura de la ladera a una distancia del centro (para que las gotitas rueden y caigan al charco) */
  const ladera = r => r > 1 ? 0 : r < 0.2 ? 1.05 : 1.05 * Math.pow((1 - r) / 0.8, 1.15);

  const medir = () => {
    const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return;
    R.setSize(w, h, false); C.aspect = w / h;
    const mitad = 1.45 / Math.min(1, C.aspect); C.position.set(0, 0.9, mitad / Math.tan(THREE.MathUtils.degToRad(C.fov / 2)));
    C.lookAt(0, 0, 0); C.updateProjectionMatrix();
  };
  medir(); addEventListener('resize', medir);

  /* ---------- movimiento ---------- */
  let mx = 0, my = 0, visible = false, activo = !document.hidden, ultimo = 0, rx = 0, ry = 0, entrada = 0, tOnda = -9, temblor = 0, proxima = 1.2;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  R.domElement.addEventListener('pointerdown', () => { lanzar(LITE ? 12 : 22, 1.35); temblor = 1; tOnda = performance.now() / 1000; window.SONIDO?.tocar('explota'); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(caja);
  document.addEventListener('visibilitychange', () => { activo = !document.hidden; });
  const salida = x => 1 - Math.pow(1 - x, 3);

  const pose = (s, dt, k) => {
    UC.uT.value = s;
    const ty = quieto ? 0.4 : 0.4 + s * 0.12 + mx * 0.3, tx = quieto ? 0 : my * 0.08;
    rx += (tx - rx) * 0.06; ry += (ty - ry) * 0.06;
    temblor *= 0.9;
    escena.rotation.set(rx + Math.sin(s * 60) * 0.01 * temblor, ry, Math.cos(s * 55) * 0.008 * temblor);
    /* al aparecer: sube desde el charco */
    figura.scale.set(1, 0.2 + 0.8 * salida(k), 1); escena.scale.setScalar(0.85 + 0.15 * salida(k));
    if (!quieto && k >= 1) { proxima -= dt; if (proxima <= 0) { lanzar(1 + (Math.random() * 3 | 0), 0.75); proxima = 1.4 + Math.random() * 2.2; } }
    for (const g of gotas) {
      if (!g.vivo) continue;
      g.v.y -= 3.2 * dt; g.m.position.addScaledVector(g.v, dt);
      const r = Math.hypot(g.m.position.x, g.m.position.z), suelo = ladera(r) + g.r * 0.6;
      if (g.m.position.y < suelo && g.v.y < 0) {
        if (r > 1.0) { g.vivo = g.m.visible = false; continue; }
        /* rueda ladera abajo como una gota de mercurio */
        g.m.position.y = suelo; const ex = g.m.position.x / (r || 1), ez = g.m.position.z / (r || 1);
        g.v.set(ex * 0.9, -0.2, ez * 0.9);
      }
      const vel = g.v.length(); g.m.scale.set(g.r, g.r * (1 + Math.min(0.6, vel * 0.15)), g.r);
    }
    ondas.forEach((o, i) => { const d = s - tOnda - i * 0.2, lenta = ((s * 0.3 + i / 3) % 1), k2 = d > 0 && d < 1.6 ? d / 1.6 : -1;
      const e = k2 >= 0 ? 1.02 + k2 * 0.4 : 1.02 + lenta * 0.3; o.scale.setScalar(e * 1.35); o.material.opacity = k2 >= 0 ? 0.5 * (1 - k2) : (quieto ? 0 : 0.1 * Math.sin(lenta * Math.PI)); });
  };
  const cuadro = t => {
    requestAnimationFrame(cuadro);
    if (!visible || !activo) { ultimo = t; return; }
    if (LITE && t - ultimo < 33) return;
    const dt = Math.min(0.05, (t - ultimo) / 1000 || 0.016); ultimo = t;
    entrada = Math.min(1, entrada + dt / 1.4);
    pose(t / 1000, dt, quieto ? 1 : entrada); R.render(S, C);
  };
  try { await R.compileAsync(S, C); } catch { R.compile(S, C); }
  requestAnimationFrame(t => { ultimo = t; requestAnimationFrame(cuadro); caja.classList.add('con-3d'); });
}
