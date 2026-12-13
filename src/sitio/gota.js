/* Escena de cromo compartida: la usan la portada y la gota que cae en la intro (mismo material, mismo shader). */
export async function armar(caja, LITE, detalle) {
  const [THREE, { RoomEnvironment }] = await Promise.all([import('three'), import('three/examples/jsm/environments/RoomEnvironment.js')]);

  const R = new THREE.WebGLRenderer({ antialias: !LITE, alpha: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, LITE ? 1 : window.TOUCH ? 1.5 : 2));
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 0.92; R.outputColorSpace = THREE.SRGBColorSpace;
  caja.append(R.domElement);
  const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  /* estudio: el cuarto gris de three.js más dos paneles de luz largos, para que el cromo tenga reflejos con forma */
  const estudio = new RoomEnvironment();
  const panel = (x, y, z, w, h, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); estudio.add(m); };
  panel(-6, 5, 4, 2, 9, 14); panel(7, -2, 3, 1.2, 10, 8); panel(0, 9, -2, 12, 1, 4);
  const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(estudio, 0.02).texture; pm.dispose();

  /* ---------- material: cromo con desplazamiento en el shader ---------- */
  const U = { uT: { value: 0 }, uPunto: { value: new THREE.Vector3(0, 0, 1) }, uOnda: { value: 0 }, uSalpica: { value: 0 }, uFuerza: { value: 1 }, uGotear: { value: 0 } };
  const metal = new THREE.MeshPhysicalMaterial({ color: 0xc4c4c1, metalness: 1, roughness: 0.08, clearcoat: LITE || window.TOUCH ? 0 : 0.6, clearcoatRoughness: 0.1, envMapIntensity: 1.15 });
  metal.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      uniform float uT, uOnda, uSalpica, uFuerza, uGotear; uniform vec3 uPunto;
      vec3 m289(vec3 x){return x-floor(x*(1./289.))*289.;} vec4 m289(vec4 x){return x-floor(x*(1./289.))*289.;}
      vec4 perm(vec4 x){return m289(((x*34.)+1.)*x);} vec4 tis(vec4 r){return 1.79284291400159-.85373472095314*r;}
      float snoise(vec3 v){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
        vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;
        vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
        i=m289(i);vec4 p=perm(perm(perm(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
        float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
        vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
        vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
        vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
        vec4 nm=tis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=nm.x;p1*=nm.y;p2*=nm.z;p3*=nm.w;
        vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
        return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}
      float alturaGota(vec3 n){
        float t=uT*.22;
        float h=snoise(n*.85+vec3(t,t*.7,-t*.5))*.2*uFuerza+snoise(n*1.7-vec3(t*.8,0.,t))*.035*uFuerza;
        float d=distance(n,uPunto);
        h+=sin(d*16.-uT*7.)*exp(-d*4.)*.05*uOnda;          /* onda donde pasa el cursor */
        h+=sin(d*10.-uT*11.)*exp(-d*2.2)*.12*uSalpica;     /* salpicadura del clic */
        return h;}
      /* al caer, la parte de arriba se estira en punta (forma de lágrima) */
      vec3 formaGota(vec3 n){vec3 p=n*(1.+alturaGota(n));float a=max(n.y,0.);p.y+=uGotear*pow(a,2.2)*1.1;p.xz*=1.-uGotear*.18*a*a;return p;}`)
      .replace('#include <beginnormal_vertex>', `
        vec3 nB=normalize(position);
        vec3 tA=normalize(abs(nB.y)<.99?cross(nB,vec3(0.,1.,0.)):cross(nB,vec3(1.,0.,0.)));vec3 tB=cross(nB,tA);
        float e=.012; vec3 pC=formaGota(nB);
        vec3 pA=formaGota(normalize(nB+tA*e)), pB=formaGota(normalize(nB+tB*e));
        vec3 objectNormal=normalize(cross(pA-pC,pB-pC)); if(dot(objectNormal,nB)<0.)objectNormal=-objectNormal;
        #ifdef USE_TANGENT
        vec3 objectTangent=vec3(tangent.xyz);
        #endif`)
      .replace('#include <begin_vertex>', 'vec3 transformed=pC;');
  };
  /* esfera con índices: muchos menos vértices que un icosaedro subdividido (cada uno evalúa el ruido 6 veces) */
  const [seg, anillos] = detalle || (LITE ? [96, 64] : window.TOUCH ? [96, 72] : [256, 192]);
  const gota = new THREE.Mesh(new THREE.SphereGeometry(1, seg, anillos), metal);
  const grupo = new THREE.Group(); grupo.add(gota); S.add(grupo);
  const clave = new THREE.DirectionalLight(0xffffff, 1.2); clave.position.set(-3, 4, 5); S.add(clave);
  return { THREE, R, S, C, U, gota, grupo };
}

/* La portada: una gota de metal líquido (cromo) que se deforma despacio.
   La forma sale de ruido 3D en el shader de vértices (las normales se recalculan ahí mismo, así el reflejo
   sigue la ola). Donde pasa el cursor la superficie se ondula; con un clic salpica; se puede arrastrar para
   girarla en cualquier dirección y sigue con inercia al soltarla. Al bajar, sube y se estira un poco.
   Con "reducir movimiento" queda quieta (solo se dibuja una vez y al arrastrar). */
export async function iniciarGota() {
  const caja = document.getElementById('escena');
  if (!caja || !window.WebGLRenderingContext) return;
  let sinGpu = false;
  try { const gl = document.createElement('canvas').getContext('webgl'), e = gl && gl.getExtension('WEBGL_debug_renderer_info');
    sinGpu = !gl || /swiftshader|llvmpipe|software|basic render/i.test(e ? String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)) : '');
    gl?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { }
  if (sinGpu && !window.FORZAR_FULL) { window.LITE = true; document.documentElement.classList.add('lite'); }
  const LITE = !!window.LITE, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const { THREE, R, S, C, U, gota, grupo } = await armar(caja, LITE);

  /* ---------- tamaño y encuadre ---------- */
  const medir = () => {
    const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return;
    R.setSize(w, h, false); C.aspect = w / h;
    const mitad = 1.95 / Math.min(1, C.aspect);
    C.position.z = mitad / Math.tan(THREE.MathUtils.degToRad(C.fov / 2)); C.updateProjectionMatrix();
  };
  medir(); addEventListener('resize', medir);

  /* ---------- interacción ---------- */
  let mx = 0, my = 0, prog = 0, progS = 0, visible = true, activo = !document.hidden;
  let ultBurbuja = 0, ax = 0, ay = 0, vx = 0, vy = 0, arrastra = false, px = 0, py = 0, movido = 0, onda = 0, salpica = 0, sucio = true;
  const lienzo = R.domElement, tactil = matchMedia('(pointer:coarse)').matches;
  lienzo.style.touchAction = tactil ? 'pan-y' : 'none'; lienzo.classList.add('arrastrable');
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), esfera = new THREE.Sphere(new THREE.Vector3(), 1.1), golpe = new THREE.Vector3();
  const tocarSuperficie = e => {
    const r = lienzo.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1));
    ray.setFromCamera(ndc, C); esfera.center.copy(grupo.position);
    if (!ray.ray.intersectSphere(esfera, golpe)) return false;
    gota.worldToLocal(golpe); U.uPunto.value.copy(golpe.normalize()); return true;
  };
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  lienzo.addEventListener('pointermove', e => {
    if (arrastra) {
      const dx = e.clientX - px, dy = tactil ? 0 : e.clientY - py; px = e.clientX; py = e.clientY; movido += Math.abs(dx) + Math.abs(dy);
      vy = dx * 0.011; vx = dy * 0.011; ay += vy; ax += vx; sucio = true; return;
    }
    if (tocarSuperficie(e)) { if (onda < 0.05 && performance.now() - ultBurbuja > 900) { ultBurbuja = performance.now(); window.SONIDO?.tocar('burbuja'); } onda = Math.min(1, onda + 0.08); }
  });
  lienzo.addEventListener('pointerdown', e => { arrastra = true; px = e.clientX; py = e.clientY; movido = 0; vx = vy = 0; lienzo.setPointerCapture?.(e.pointerId); lienzo.classList.add('agarrada'); });
  const soltar = e => {
    if (!arrastra) return; arrastra = false; lienzo.classList.remove('agarrada');
    if (movido < 6 && tocarSuperficie(e)) { salpica = 1; caja.classList.add('toque'); setTimeout(() => caja.classList.remove('toque'), 600); window.SONIDO?.tocar('gota'); } else if (movido >= 6) window.SONIDO?.tocar('estira');
    sucio = true;
  };
  lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar);
  addEventListener('scroll', () => { prog = Math.min(1, scrollY / Math.max(1, caja.parentElement.offsetHeight)); sucio = true; }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(caja);
  document.addEventListener('visibilitychange', () => { activo = !document.hidden; });

  /* ---------- cuadro ---------- */
  let ultimo = 0, rx = 0.15, ry = 0, intro = quieto ? 1 : 0;
  const salida = x => 1 - Math.pow(1 - x, 3);
  const cuadro = t => {
    requestAnimationFrame(cuadro);
    if (!visible || !activo) { ultimo = t; return; }
    if ((LITE || window.TOUCH) && t - ultimo < 30) return;
    const dt = Math.min(0.05, (t - ultimo) / 1000 || 0.016); ultimo = t;
    const mueve = !quieto || arrastra || Math.abs(vx) + Math.abs(vy) > 1e-4 || salpica > 0.01 || onda > 0.01 || sucio;
    if (!mueve) return; sucio = false;
    if (!quieto) U.uT.value += dt;
    if (!arrastra) { ax += vx; ay += vy; vx *= 0.93; vy *= 0.93; }
    onda = Math.max(0, onda - dt * 0.6); salpica = Math.max(0, salpica - dt * 0.9);
    U.uOnda.value = onda; U.uSalpica.value = salpica;
    progS += (prog - progS) * 0.08;
    intro = Math.min(1, intro + dt / 1.4); const ki = salida(intro);
    const tx = (quieto ? 0 : my * 0.25) + ax + 0.15, ty = (quieto ? 0 : mx * 0.4 + U.uT.value * 0.05) + ay;
    const suave = arrastra ? 0.3 : 0.06;
    rx += (tx - rx) * suave; ry += (ty - ry) * suave;
    gota.rotation.set(rx, ry, 0);
    /* entra creciendo desde una gota chica; al bajar sube, se estira y se aleja */
    const esc = 0.55 + 0.45 * ki;
    grupo.scale.set(esc * (1 - progS * 0.1), esc * (1 + progS * 0.18), esc * (1 - progS * 0.1));
    grupo.position.y = (quieto ? 0 : Math.sin(U.uT.value * 0.7) * 0.04) + progS * 0.5;
    U.uFuerza.value = 0.6 + 0.4 * ki + progS * 0.4;
    R.render(S, C);
  };
  try { await R.compileAsync(S, C); } catch { R.compile(S, C); }
  R.render(S, C);
  requestAnimationFrame(t => { ultimo = t; requestAnimationFrame(cuadro); caja.classList.add('con-3d'); dispatchEvent(new Event('gota-lista')); });
}

/* Gota de la intro: el mismo cromo 3D en un lienzo a pantalla completa. La intro la mueve con poner(y, estira)
   (y de 0 a 1 = de arriba al piso), choca() la aplasta y salpica, y destruir() libera el contexto de WebGL. */
export async function gotaIntro(caja) {
  if (!caja || !window.WebGLRenderingContext) return null;
  const LITE = !!window.LITE;
  const { THREE, R, S, C, U, gota, grupo } = await armar(caja, LITE, LITE || window.TOUCH ? [64, 48] : [128, 96]);
  R.domElement.className = 'intro-lienzo';
  let alto = 1, y = 0, estira = 1, choque = -1, vivo = true, ultimo = performance.now();
  const medir = () => {
    R.setSize(innerWidth, innerHeight, false); C.aspect = innerWidth / innerHeight; C.position.z = 10; C.updateProjectionMatrix();
    alto = 2 * C.position.z * Math.tan(THREE.MathUtils.degToRad(C.fov / 2));   /* alto visible en unidades del mundo */
  };
  medir(); addEventListener('resize', medir);
  const px = n => n / innerHeight * alto;                     /* pixeles de pantalla a unidades */
  const cuadro = t => {
    if (!vivo) return; requestAnimationFrame(cuadro);
    const dt = Math.min(0.05, (t - ultimo) / 1000); ultimo = t; U.uT.value += dt;
    const r = px(Math.min(52, innerWidth * 0.07)), piso = 0.5 * alto - px(innerHeight * 0.78);
    let sx = 1, sy = estira;
    if (choque >= 0) {                                         /* aplastón con rebote y salpicadura */
      choque += dt; const k = Math.min(1, choque / 0.5);
      sy = 1 - 0.62 * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2) + 0.12 * Math.sin(k * Math.PI * 3) * (1 - k);
      sx = 1 + (1 - sy) * 1.1; U.uGotear.value *= 0.8; U.uSalpica.value = Math.max(0, 1 - k * 0.6);
    } else { U.uGotear.value = Math.min(0.9, (estira - 1) * 2.6); sx = 1 / Math.sqrt(estira); }
    grupo.scale.set(r * sx, r * sy, r * sx);
    const arriba = 0.5 * alto - px(innerHeight * 0.08) - r;
    grupo.position.y = choque >= 0 ? piso + r * sy : arriba + (piso + r - arriba) * y;
    gota.rotation.set(0.15, U.uT.value * 0.4, 0);
    if (choque >= 0) { moverGotitas(dt); gota.visible = choque < 0.55; }
    /* telón: centro en el punto del choque (el piso está al 78 % desde arriba) */
    const dpr = R.getPixelRatio(); UT.uT.value = U.uT.value; UT.uRes.value.set(innerWidth * dpr, innerHeight * dpr);
    UT.uC.value.set(innerWidth / 2 * dpr, innerHeight * 0.22 * dpr);
    if (abre >= 0) {
      /* la salpicadura moja toda la pantalla en ~0,45 s; luego el metal se escurre hacia abajo en ~1,4 s */
      abre += dt; const kR = Math.min(1, abre / 0.45), kL = Math.min(1, Math.max(0, (abre - 0.4) / 1.4));
      UT.uR.value = (1 - Math.pow(1 - kR, 3)) * Math.hypot(innerWidth, innerHeight) * dpr * 1.2;
      UT.uL.value = kL < 0.5 ? 2 * kL * kL : 1 - Math.pow(-2 * kL + 2, 2) / 2; telon.visible = kL < 1;
    }
    R.autoClear = true; if (telon.visible) { R.render(S2, C); R.autoClear = false; } R.render(S, C); R.autoClear = true;
  };
  /* el telón negro lo dibuja el shader: al abrir, una salpicadura de metal líquido con borde ondulado de cromo
     se expande desde el choque (con ondas que la siguen) y por dentro deja ver la página */
  const UT = { uR: { value: 0 }, uL: { value: 0 }, uT: { value: 0 }, uC: { value: new THREE.Vector2() }, uRes: { value: new THREE.Vector2(1, 1) } };
  const telon = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: UT, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: "void main(){gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `uniform float uR,uT,uL; uniform vec2 uC,uRes;
      /* 1) antes del choque: negro. 2) la salpicadura de cromo se expande desde el piso y moja toda la pantalla.
         3) el metal se escurre hacia abajo con chorreados y, donde se seca, ya se ve la página. */
      float ondas(float a){return sin(a*5.+uT*2.)*.5+sin(a*9.-uT*3.)*.3+sin(a*17.+uT*5.)*.2;}
      void main(){
        vec2 f=gl_FragCoord.xy, p=f-uC; float d=length(p), a=atan(p.y,p.x), px=uRes.y/900.;
        float borde=uR*(1.+.08*ondas(a))+uR*.07*pow(max(0.,sin(a*7.+1.3)),6.);
        float mojado=1.-smoothstep(borde-1.5*px,borde+1.5*px,d);
        /* superficie de metal líquido: bandas de reflejo que se mueven con las ondas del choque */
        float ola=sin(d/(64.*px)-uT*6.)*exp(-d/(uRes.y*.55))*.9;   /* anillos del choque, solo cerca */
        float c=.5+.5*sin(f.y/(230.*px)+.7*sin(f.x/(320.*px)+uT*.5)+ola);
        float cromo=.05+.78*pow(c,7.)+.3*pow(.5+.5*sin(f.y/(74.*px)+f.x/(420.*px)+ola*.5+1.),28.)+.08*c;
        float aro=exp(-pow((d-borde)/(9.*px),2.))*mojado;           /* borde brillante del frente */
        /* escurrido: lo seco baja desde arriba; los chorreados cuelgan más abajo en algunas columnas */
        float yArriba=uRes.y-f.y;
        float chorro=pow(.5+.5*sin(f.x/(23.*px)+1.7),10.)*.22+pow(.5+.5*sin(f.x/(61.*px)-.4),6.)*.12+.04*sin(f.x/(9.*px));
        float frente=uL*uRes.y*1.45-chorro*uRes.y;
        float seco=1.-smoothstep(frente-2.*px,frente+2.*px,yArriba);
        float menisco=exp(-pow((yArriba-frente)/(6.*px),2.))*mojado*step(.001,uL);
        vec3 metal=vec3(cromo)+aro*.9+menisco*.8;
        float liquido=mojado*(1.-seco);
        vec3 col=mix(vec3(.027),metal,mojado);
        float al=max(1.-mojado, liquido);
        al=max(al, menisco*(1.-seco*.6));
        gl_FragColor=vec4(col,al);
      }`,
  }));
  /* el telón va en su propia escena y se dibuja antes, así la gota y las gotitas quedan siempre encima */
  const S2 = new THREE.Scene(); telon.frustumCulled = false; S2.add(telon);
  let abre = -1;
  /* gotitas de la explosión: el mismo cromo, con gravedad; salen del punto del choque y caen fuera de la pantalla */
  const gotitas = [], geoChica = new THREE.SphereGeometry(1, 32, 24);
  for (let i = 0; i < (LITE ? 10 : 18); i++) { const m = new THREE.Mesh(geoChica, gota.material); m.visible = false; S.add(m); gotitas.push({ m, v: new THREE.Vector3(), r: 0 }); }
  const explotar = () => {
    const r = px(Math.min(52, innerWidth * 0.07)), piso = 0.5 * alto - px(innerHeight * 0.78);
    gotitas.forEach((g, i) => {
      const a = Math.PI * (0.08 + 0.84 * Math.random()), vel = alto * (0.45 + Math.random() * 0.75);
      g.v.set(Math.cos(a) * vel * (0.7 + Math.random() * 0.6), Math.sin(a) * vel, (Math.random() - 0.5) * vel * 0.6);
      g.r = r * (0.12 + Math.random() * 0.3) * (i < 3 ? 1.6 : 1);
      g.m.position.set((Math.random() - 0.5) * r, piso + r * 0.3, 0); g.m.scale.setScalar(g.r); g.m.visible = true;
    });
  };
  const moverGotitas = dt => gotitas.forEach(g => {
    if (!g.m.visible) return;
    g.v.y -= alto * 1.9 * dt; g.m.position.addScaledVector(g.v, dt);
    const s = g.v.length() / alto; g.m.scale.set(g.r / Math.sqrt(1 + s * 0.4), g.r * (1 + s * 0.4), g.r / Math.sqrt(1 + s * 0.4));
    g.m.lookAt(g.m.position.clone().add(g.v)); g.m.rotateX(Math.PI / 2);
    if (g.m.position.y < -alto) g.m.visible = false;
  });
  try { await R.compileAsync(S, C); } catch { R.compile(S, C); }
  R.compile(S2, C);
  requestAnimationFrame(cuadro);
  return {
    poner(ny, ne) { y = ny; estira = ne; },
    abrir() { abre = 0; },
    choca() { choque = 0; U.uPunto.value.set(0, -1, 0); setTimeout(explotar, 120); },
    destruir() { vivo = false; removeEventListener('resize', medir); R.dispose(); R.forceContextLoss?.(); R.domElement.remove(); },
  };
}
