/* Iniciales de metal (sección Sobre mí): "GS" en cromo 3D que se derriten despacio sobre un charco de mercurio.
   Las letras salen de formas extruidas (arcos y barras, sin fuentes externas). De la parte de abajo cuelgan
   gotas que se estiran poco a poco, se sueltan, caen al charco y hacen ondas. Al pasar el mouse se derriten
   más rápido; al tocarlas tiemblan y sueltan todas las gotas a la vez. Se inclinan hacia el cursor.
   Se carga solo cuando la sección se acerca a la pantalla. */
export async function iniciarIniciales() {
  const caja = document.getElementById('escultura');
  if (!caja || !window.WebGLRenderingContext) return;
  const LITE = !!window.LITE, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const [T, { RoomEnvironment }] = await Promise.all([import('three'), import('three/examples/jsm/environments/RoomEnvironment.js')]);
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

  const R = new T.WebGLRenderer({ antialias: !LITE, alpha: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, LITE ? 1 : 2));
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.0; R.outputColorSpace = T.SRGBColorSpace;
  caja.append(R.domElement);
  const S = new T.Scene(), C = new T.PerspectiveCamera(26, 1, 0.1, 50);
  /* estudio con paneles de luz largos para que el cromo tenga reflejos con forma */
  const estudio = new RoomEnvironment();
  const panel = (x, y, z, w, h, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); estudio.add(m); };
  panel(-6, 5, 4, 2, 9, 14); panel(7, -2, 3, 1.2, 10, 8); panel(0, 9, -2, 12, 1, 4);
  const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(estudio, 0.03).texture; S.environmentIntensity = 0.75; pm.dispose();
  const clave = new T.DirectionalLight(0xffffff, 1.6); clave.position.set(-3, 4, 5); S.add(clave);
  const contra = new T.DirectionalLight(css('--vivo') || '#7cb85a', 4); contra.position.set(4, 2, -4); S.add(contra);

  /* ---------- las letras ---------- */
  const sector = (cx, cy, ri, ro, a0, a1, cw) => {
    const s = new T.Shape();
    s.moveTo(cx + ro * Math.cos(a0), cy + ro * Math.sin(a0));
    s.absarc(cx, cy, ro, a0, a1, cw);
    s.lineTo(cx + ri * Math.cos(a1), cy + ri * Math.sin(a1));
    s.absarc(cx, cy, ri, a1, a0, !cw);
    s.closePath(); return s;
  };
  const caja2 = (x0, y0, x1, y1) => { const s = new T.Shape(); s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath(); return s; };
  const GX = -1.2, SX = 1.2;
  const formas = [
    sector(GX, 0, 0.6, 1, Math.PI / 4, Math.PI * 2, false),          /* G: anillo abierto arriba a la derecha */
    caja2(GX + 0.12, -0.24, GX + 1, 0.0),                               /* G: la barra */
    sector(SX, 0.5, 0.31, 0.69, 0.4, Math.PI * 1.5, false),           /* S: curva de arriba */
    sector(SX, -0.5, 0.31, 0.69, Math.PI / 2, -Math.PI + 0.4, true),  /* S: curva de abajo */
  ];
  const geo = new T.ExtrudeGeometry(formas, { depth: 0.38, curveSegments: LITE ? 24 : 56, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: LITE ? 2 : 4 });
  geo.translate(0, 0, -0.19);
  /* se derriten: la parte de abajo cuelga un poco, con ondas que bajan */
  const UD = { uT: { value: 0 }, uFuerza: { value: 0.35 } };
  const metal = new T.MeshPhysicalMaterial({ color: css('--m2') || '#bcc1b6', metalness: 1, roughness: 0.1, clearcoat: LITE ? 0 : 0.8, clearcoatRoughness: 0.08 });
  metal.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, UD);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT,uFuerza;')
      .replace('#include <begin_vertex>', `vec3 transformed=position;
        float bajo=smoothstep(-.2,-1.2,position.y);
        float cuelga=pow(max(0.,sin(position.x*5.3+1.7)),6.)*.55+pow(max(0.,sin(position.x*9.1-.6)),10.)*.4;
        transformed.y-=bajo*(cuelga*uFuerza+.04*sin(uT*1.3+position.x*3.));
        transformed.x+=bajo*.015*sin(uT*2.+position.y*6.);`);
  };
  const letras = new T.Mesh(geo, metal);
  const figura = new T.Group(); figura.add(letras);
  /* gotas colgando de la parte de abajo de cada letra */
  const gotaMat = new T.MeshPhysicalMaterial({ color: 0xe9ece5, metalness: 1, roughness: 0.04, clearcoat: 1 });
  /* forma de lágrima: fina arriba y con una gota gorda al final */
  const geoCuelga = new T.LatheGeometry([[0, 0.03], [0.08, 0], [0.055, -0.25], [0.04, -0.55], [0.05, -0.72], [0.085, -0.84], [0.088, -0.93], [0.06, -0.99], [0, -1.01]].map(([x, y]) => new T.Vector2(x, y)), 24);
  const PUNTOS = [
    [GX + Math.cos(-1.9) * 0.97, Math.sin(-1.9) * 0.97], [GX + Math.cos(-1.25) * 0.97, Math.sin(-1.25) * 0.97], [GX + Math.cos(-2.6) * 0.97, Math.sin(-2.6) * 0.97],
    [SX + Math.cos(-2.25) * 0.67, -0.5 + Math.sin(-2.25) * 0.67], [SX + Math.cos(-0.75) * 0.67, -0.5 + Math.sin(-0.75) * 0.67],
  ];
  const cuelgan = PUNTOS.map(([x, y], i) => {
    const m = new T.Mesh(geoCuelga, gotaMat); m.position.set(x, y + 0.05, 0.12 - (i % 2) * 0.24); figura.add(m);
    return { m, k: Math.random(), vel: 0.18 + Math.random() * 0.14 };
  });
  figura.scale.setScalar(0.43);
  /* el charco donde caen las gotas */
  const charco = new T.Mesh(new T.CircleGeometry(1.2, LITE ? 64 : 128), new T.MeshStandardMaterial({ color: 0x050705, metalness: 1, roughness: 0.06, envMapIntensity: 0.18 }));
  charco.rotation.x = -Math.PI / 2; charco.position.y = -0.002;
  const aro = new T.Mesh(new T.TorusGeometry(1.2, 0.01, 8, 128), metal); aro.rotation.x = Math.PI / 2;
  const ondaMat = new T.MeshBasicMaterial({ color: 0xb9e0a8, transparent: true, opacity: 0, depthWrite: false });
  const ondas = [...Array(6)].map(() => { const m = new T.Mesh(new T.RingGeometry(0.97, 1, 96), ondaMat.clone()); m.rotation.x = -Math.PI / 2; m.position.y = 0.004; return { m, t: -9, x: 0, z: 0 }; });
  const escena = new T.Group(); escena.add(figura, charco, aro, ...ondas.map(o => o.m)); S.add(escena);
  const ALTO = 0.43 + 0.45; figura.position.y = ALTO;
  escena.position.y = -0.55;

  /* gotas que caen al charco */
  const geoG = new T.SphereGeometry(1, 20, 14), v = new T.Vector3();
  const caen = [...Array(14)].map(() => { const m = new T.Mesh(geoG, gotaMat); m.visible = false; escena.add(m); return { m, vy: 0, r: 0, vivo: false }; });
  let ondaN = 0;
  const soltar = c => {
    c.m.getWorldPosition(v); escena.worldToLocal(v);
    const g = caen.find(q => !q.vivo); if (!g) return;
    g.r = 0.03 + c.k * 0.025; g.vy = -0.2; g.m.position.set(v.x, v.y - 0.43 * c.m.scale.y, v.z); g.m.scale.setScalar(g.r); g.m.visible = g.vivo = true;
  };

  const medir = () => {
    const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return;
    R.setSize(w, h, false); C.aspect = w / h;
    const mitad = 1.45 / Math.min(1, C.aspect); C.position.set(0, 0.9, mitad / Math.tan(T.MathUtils.degToRad(C.fov / 2)));
    C.lookAt(0, 0.1, 0); C.updateProjectionMatrix();
  };
  medir(); addEventListener('resize', medir);

  /* ---------- movimiento ---------- */
  let mx = 0, my = 0, visible = false, activo = !document.hidden, ultimo = 0, rx = 0, ry = 0, entrada = 0, temblor = 0, encima = false, prisa = 1;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  R.domElement.addEventListener('pointerenter', () => { encima = true; });
  R.domElement.addEventListener('pointerleave', () => { encima = false; });
  R.domElement.addEventListener('pointerdown', () => { temblor = 1; cuelgan.forEach(c => { if (c.k > 0.25) { soltar(c); c.k = 0; } }); window.SONIDO?.tocar('explota'); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(caja);
  document.addEventListener('visibilitychange', () => { activo = !document.hidden; });
  const salida = x => 1 - Math.pow(1 - x, 3);

  const pose = (s, dt, k) => {
    UD.uT.value = s;
    prisa += ((encima ? 2.6 : 1) - prisa) * 0.05;
    UD.uFuerza.value = 0.3 + 0.12 * Math.sin(s * 0.4) + (prisa - 1) * 0.08;
    const ty = quieto ? 0.25 : 0.25 + Math.sin(s * 0.3) * 0.2 + mx * 0.35, tx = quieto ? 0 : my * 0.08;
    rx += (tx - rx) * 0.06; ry += (ty - ry) * 0.06; temblor *= 0.9;
    escena.rotation.set(rx + Math.sin(s * 60) * 0.012 * temblor, ry, Math.cos(s * 55) * 0.01 * temblor);
    escena.scale.setScalar(0.85 + 0.15 * salida(k)); figura.position.y = ALTO + (1 - salida(k)) * 0.4;
    /* cada gota colgante se estira, se suelta y vuelve a empezar */
    cuelgan.forEach(c => {
      if (!quieto && k >= 1) { c.k += dt * c.vel * prisa; if (c.k >= 1) { soltar(c); c.k = 0; c.vel = 0.18 + Math.random() * 0.14; } }
      const e = quieto ? 0.4 : c.k;
      c.m.scale.set(0.8 + e * 0.5, 0.12 + e * 1.15, 0.8 + e * 0.5);
    });
    for (const g of caen) {
      if (!g.vivo) continue;
      g.vy -= 3.4 * dt; g.m.position.y += g.vy * dt;
      g.m.scale.set(g.r, g.r * (1 + Math.min(0.8, -g.vy * 0.25)), g.r);
      if (g.m.position.y <= g.r * 0.5) {
        g.vivo = g.m.visible = false;
        const o = ondas[ondaN++ % ondas.length]; o.t = s; o.m.position.x = g.m.position.x; o.m.position.z = g.m.position.z;
      }
    }
    ondas.forEach(o => { const d = (s - o.t) / 1.4; if (d < 0 || d > 1) { o.m.material.opacity = 0; return; }
      o.m.scale.setScalar(0.06 + d * 0.5); o.m.material.opacity = 0.55 * (1 - d); });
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
