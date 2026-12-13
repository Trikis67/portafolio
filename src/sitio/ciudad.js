/* Fondo de toda la página. La intro es un estudio de fotografía: fondo gris oscuro sin bordes con una luz
   suave arriba y un piso de espejo negro. La gota 3D de cromo (mismo material que la portada, sale de armar())
   cae, choca con el espejo y la página aparece. Después la cámara queda mirando una superficie de mercurio
   oscuro que hace ondas detrás del cursor. */
import { armar } from './gota.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

const GOLPE = 1.2, LISTO = 1.9;   /* s: cuándo choca la gota y cuándo entra el contenido */

export async function iniciarCiudad() {
  const H = document.documentElement, conIntro = H.classList.contains('con-intro');
  const quieto = H.classList.contains('quieto') || matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!window.WebGLRenderingContext) { revelar(); return; }
  const caja = document.createElement('div'); caja.className = 'ciudad'; caja.setAttribute('aria-hidden', 'true');
  document.body.prepend(caja);
  const LITE = !!window.LITE;
  let THREE, R, S, C, U, gota, grupo;
  try { ({ THREE, R, S, C, U, gota, grupo } = await armar(caja, LITE, LITE || window.TOUCH ? [96, 72] : [160, 120])); }
  catch (e) { caja.remove(); revelar(); throw e; }
  const T = THREE;
  R.setPixelRatio(Math.min(devicePixelRatio || 1, LITE ? 1 : 1.5));
  C.fov = 40; C.near = 0.1; C.far = 200;

  /* estudio: fondo gris oscuro sin bordes, una luz suave arriba al centro y viñeta */
  const UC = { uT: { value: 0 }, uGlow: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uOsc: { value: 0 } };
  const cielo = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: UC, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.9999,1.);}',
    fragmentShader: `varying vec2 v;uniform float uT,uGlow,uOsc;uniform vec2 uRes;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){vec2 p=v;float asp=uRes.x/uRes.y;
        vec2 d=(p-vec2(.5,.78))*vec2(asp*.55,1.);float luz=exp(-dot(d,d)*2.2);
        float c=.035+.13*luz+.03*smoothstep(.2,.6,p.y);
        c+=.06*uGlow*exp(-dot((p-vec2(.5,.4))*vec2(asp,1.),(p-vec2(.5,.4))*vec2(asp,1.))*6.);
        c*=1.-.55*length((p-.5)*vec2(1.,1.2));c*=1.-uOsc*.7;c+=(h(p*uRes+uT)-.5)*.01;
        gl_FragColor=vec4(vec3(c),1.);}`,
  }));
  cielo.frustumCulled = false; cielo.renderOrder = -10; S.add(cielo);

  /* piso: espejo negro que refleja la gota, con un charco de luz suave debajo del foco */
  const espejo = new Reflector(new T.PlaneGeometry(60, 40), { color: 0x6a6a6a, textureWidth: Math.round(innerWidth * 0.5), textureHeight: Math.round(innerHeight * 0.5) });
  espejo.rotation.x = -Math.PI / 2; espejo.position.z = -2; S.add(espejo);
  const suelo = new T.Mesh(new T.PlaneGeometry(60, 40), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uA: { value: 1 } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 v;uniform float uA;void main(){vec2 d=(v-vec2(.5,.6))*vec2(60.,40.);float l=exp(-dot(d,d)*.012);gl_FragColor=vec4(vec3(.5)*l,(.82-.5*l)*uA);}' }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.set(0, 0.001, -2); S.add(suelo);
  /* fondo de la página: al terminar la intro la cámara se sumerge en el charco y queda mirando una superficie
     de mercurio oscuro (distinta de la ciudad). Ondas lentas, una que sale de la gota y otra donde pasa el cursor */
  const NC = 8, UL = { uT: { value: 0 }, uMez: { value: 0 }, uCur: { value: [...Array(NC)].map(() => new T.Vector3(0, -99, -99)) } };
  const liquido = new T.Mesh(new T.PlaneGeometry(320, 320), new T.ShaderMaterial({
    uniforms: UL, transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;uniform float uT,uMez;uniform vec3 uCur[8];
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      float alto(vec2 p){
        float a=(n(p*.35+vec2(uT*.05,uT*.03))-.5)*.9+(n(p*.9-vec2(uT*.08,0.))-.5)*.25;
        float d=length(p-vec2(0.,2.));a+=sin(d*3.2-uT*1.6)*.06*exp(-d*.12);
        for(int i=0;i<8;i++){float dc=length(p-uCur[i].xy),tc=uT-uCur[i].z;a+=sin(dc*6.-tc*6.)*.09*exp(-dc*1.1)*exp(-tc*1.4)*step(0.,tc);}
        return a;}
      void main(){vec2 p=w.xz;float e=.04;float a=alto(p);
        vec3 nn=normalize(vec3(-(alto(p+vec2(e,0.))-a)/e,1.,-(alto(p+vec2(0.,e))-a)/e));
        vec3 v=normalize(cameraPosition-w);vec3 r=reflect(-v,nn);
        vec3 c=mix(vec3(.012,.018,.012),vec3(.05,.075,.045),smoothstep(-.2,.9,r.y));
        c+=vec3(.16,.24,.13)*pow(max(dot(r,normalize(vec3(-.4,.6,-.7))),0.),40.);
        c+=vec3(.55,.6,.52)*pow(max(dot(r,normalize(vec3(.5,.7,-.5))),0.),220.)*.6;
        c*=1.-smoothstep(10.,40.,length(cameraPosition-w))*.7;
        c+=(h(gl_FragCoord.xy+uT)-.5)*.012;
        c=vec3(dot(c,vec3(.3,.59,.11)));gl_FragColor=vec4(c,uMez);}`,
  }));
  liquido.rotation.x = -Math.PI / 2; liquido.position.set(0, 0.002, -80); liquido.renderOrder = 1; S.add(liquido);
  const rayo = new T.Raycaster(), ptr = new T.Vector2(), plano = new T.Plane(new T.Vector3(0, 1, 0), 0), golpePto = new T.Vector3();
  /* el agua sigue al mouse: cada ~70 ms deja una onda nueva donde está el cursor (estela de 8) */
  let ultCur = 0, iCur = 0;
  addEventListener('pointermove', e => { const ahora = performance.now(); if (ahora - ultCur < 70) return; ultCur = ahora;
    ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); rayo.setFromCamera(ptr, C);
    if (rayo.ray.intersectPlane(plano, golpePto)) { UL.uCur.value[iCur].set(golpePto.x, golpePto.z, UL.uT.value); iCur = (iCur + 1) % NC; } }, { passive: true });
  const anilloMat = new T.MeshStandardMaterial({ color: 0xa0a0a0, metalness: 1, roughness: 0.25, transparent: true, opacity: 0.7 });
  const ondas = [...Array(6)].map(() => { const m = new T.Mesh(new T.TorusGeometry(1, 0.012, 8, 160), anilloMat); m.rotation.x = Math.PI / 2; m.visible = false; S.add(m); return m; });
  const gotitas = [...Array(LITE ? 10 : 18)].map(() => { const m = new T.Mesh(new T.SphereGeometry(1, 24, 16), gota.material); m.visible = false; m.userData = { vx: (Math.random() - 0.5) * 6, vy: 2.5 + Math.random() * 4.5, vz: (Math.random() - 0.5) * 4, r: 0.07 + Math.random() * 0.1 }; S.add(m); return m; });

  const cl = v => Math.max(0, Math.min(1, v)), io = v => v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2, oe = v => 1 - Math.pow(1 - v, 3), mez = (a, b, k) => a + (b - a) * k;
  const movil = () => innerWidth / innerHeight < 1;
  const medir = () => { R.setSize(innerWidth, innerHeight, false); C.aspect = innerWidth / innerHeight; C.fov = movil() ? 62 : (C.aspect < 1.6 ? 46 : 38); C.updateProjectionMatrix(); UC.uRes.value.set(innerWidth, innerHeight); };
  medir(); addEventListener('resize', medir);

  /* sin intro (o con movimiento reducido) la escena empieza ya asentada */
  let t0 = performance.now() - (conIntro && !quieto ? 0 : (LISTO + 3) * 1000), avisado = !conIntro, revelado = !conIntro, golpe = false;
  /* la intro nunca obliga a esperar: cualquier toque, tecla o rueda salta casi al final (la inmersión se sigue viendo) */
  if (conIntro && !quieto) {
    const saltar = () => { const t = (performance.now() - t0) / 1000; if (t < LISTO - 0.3) t0 = performance.now() - (LISTO - 0.3) * 1000; quitar(); };
    const ev = ['pointerdown', 'keydown', 'wheel', 'touchstart'], quitar = () => ev.forEach(e => removeEventListener(e, saltar));
    ev.forEach(e => addEventListener(e, saltar, { passive: true, once: true }));
  }
  let k = 0;   /* avance del scroll suavizado */
  /* ya sumergida la cámara se dibuja a menos resolución (el mercurio es suave) pero a todos los cuadros, para que no se vea trabado al bajar */
  let bajo = false;
  const cuadro = ahora => {
    if (!quieto) requestAnimationFrame(cuadro);
    if (document.hidden) return;
    const t = (ahora - t0) / 1000, tt = ahora / 1000;
    U.uT.value = tt;
    const meta = scrollY / innerHeight; k += (meta - k) * 0.08;
    /* cámara: baja despacio hacia el charco; al hacer scroll mira hacia el cielo */
    const c = io(cl(t / LISTO));
    const dz = io(cl((t - LISTO + 0.4) / 1.7)), av = k * 2.4;
    if (!bajo && dz >= 0.999) { bajo = true; R.setPixelRatio(Math.min(devicePixelRatio || 1, 1) * 0.75); medir(); espejo.visible = false; }   /* inmersión en el charco y avance con el scroll */
    const alt = movil() ? 16 : 13;
    C.position.set(0, mez(mez(6.2, 3.2, c), alt, dz), mez(mez(24, 19, c), 6.5, dz) - av * dz);
    C.lookAt(0, mez(mez(6, movil() ? 6 : 4.4, c), 0, dz), mez(0, -3.2, dz) - av * dz);
    /* la gota: cae en lágrima, choca y se queda aplastada en el suelo, viva */
    let y, sx = 1, sy = 1;
    if (t < GOLPE) { const q = t / GOLPE; y = 15 - (15 - 0.95) * q * q; U.uGotear.value = 0.9 * q; sy = 1 + 0.25 * q; sx = 1 - 0.1 * q; }
    else {
      const q = t - GOLPE, e = oe(cl(q / 0.45)), reb = Math.exp(-q * 3.2) * Math.sin(q * 14);
      sx = mez(1.4, 1.75, e) + reb * 0.25; sy = mez(0.55, 0.34, e) - reb * 0.12; y = 0.95 * sy * 0.82;
      U.uGotear.value *= 0.85; U.uSalpica.value = Math.max(0, 1 - q * 0.7); U.uFuerza.value = 0.7 + 0.5 * Math.exp(-q * 2);
      if (!golpe) { golpe = true; U.uPunto.value.set(0, 1, 0); if (conIntro) { window.SONIDO?.tocar('explota'); dispatchEvent(new Event('intro-choque')); } }
    }
    grupo.position.set(0, y - dz * 1.6, 2);   /* al sumergirse la cámara, la gota se funde con el mercurio */ grupo.scale.set(1.05 * sx * (1 + dz * 0.3), 1.05 * sy * (1 - dz * 0.7), 1.05 * sx * (1 + dz * 0.3)); grupo.visible = dz < 0.98; gota.rotation.set(0, tt * 0.25, 0);
    gotitas.forEach(m => { const d = t - GOLPE; m.visible = d > 0 && d < 1.2; if (!m.visible) return; const u = m.userData; m.position.set(u.vx * d, Math.max(0.03, 0.3 + u.vy * d - 9.8 * d * d), 2 + u.vz * d); m.scale.setScalar(u.r * (1 - d / 1.2)); });
    ondas.forEach((r, i) => { const d = t - (GOLPE + i * 0.2); r.visible = d > 0 && d < 2.2; if (!r.visible) return; r.position.set(0, 0.01, 2); const e = 1.6 + d * 5.5; r.scale.set(e, e, 1); r.material.opacity = 0.7 * (1 - d / 2.2); });
    /* después: el charco respira con ondas lentas que salen de la gota */
    const dm = t > GOLPE ? Math.exp(-(t - GOLPE) * 1.1) : 0;
    UL.uT.value = tt; UL.uMez.value = dz; espejo.visible = dz < 0.999; suelo.material.uniforms.uA.value = 1 - dz;
    UC.uT.value = tt; UC.uGlow.value = Math.exp(-Math.pow((t - GOLPE - 0.1) * 2.5, 2)); UC.uOsc.value = Math.max(dz, 0);
    
    if (!revelado && t > LISTO) { revelado = true; revelar();
      /* la página aparece directo: el fondo salta a su estado final (detrás del contenido que entra) */
      t0 = ahora - (LISTO + 1.4) * 1000; }
    R.render(S, C);
  };
  requestAnimationFrame(cuadro);
  if (quieto) { addEventListener('scroll', () => requestAnimationFrame(cuadro), { passive: true }); addEventListener('resize', () => requestAnimationFrame(cuadro)); }
  caja.classList.add('on');
}

/* entra el contenido encima de la escena (la escena no se va) */
export function revelar() {
  const H = document.documentElement;
  if (!H.classList.contains('con-intro') || H.classList.contains('intro-fuera')) return;
  H.classList.add('intro-fuera');
  dispatchEvent(new Event('intro-fin'));
  setTimeout(() => H.classList.remove('con-intro', 'intro-fuera'), 1600);
}
