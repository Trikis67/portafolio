/* Fondo de toda la página: una ciudad de noche (negro y verde oliva) sobre un charco de mercurio.
   La intro pasa aquí mismo: la gota 3D de cromo (mismo material y shader que la portada, sale de armar())
   cae, choca con el charco y se queda en el suelo. La escena NO desaparece: el contenido de la página
   sube encima y la ciudad sigue de fondo. Al bajar, la cámara mira al cielo y el fondo se oscurece,
   para que el fondo siempre sea lo más oscuro de la paleta. */
import { armar } from './gota.js';

const GOLPE = 1.5, LISTO = 3.4;   /* s: cuándo choca la gota y cuándo entra el contenido */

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

  /* cielo: niebla verde oliva muy oscura con grano */
  const UC = { uT: { value: 0 }, uGlow: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uOsc: { value: 0 } };
  const cielo = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: UC, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.9999,1.);}',
    fragmentShader: `varying vec2 v;uniform float uT,uGlow,uOsc;uniform vec2 uRes;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
      void main(){vec2 p=v;float asp=uRes.x/uRes.y;
        vec3 c=mix(vec3(.03,.05,.03),vec3(.006,.008,.006),smoothstep(.2,1.,p.y));
        vec2 q=vec2(p.x*asp,p.y)*2.;float w=fbm(q+vec2(uT*.025,0.));float cl=fbm(q*1.4+vec2(w*1.6-uT*.04,w));
        c+=vec3(.05,.085,.04)*pow(cl,2.)*smoothstep(1.,.3,p.y);
        vec2 d=(p-vec2(.5,.36))*vec2(asp,1.);c+=vec3(.1,.17,.08)*exp(-dot(d,d)*5.)*uGlow;
        c*=1.-.6*length((p-.5)*vec2(1.1,1.));c*=1.-uOsc*.55;c+=(h(p*uRes+uT)-.5)*.018;
        gl_FragColor=vec4(c,1.);}`,
  }));
  cielo.frustumCulled = false; cielo.renderOrder = -10; S.add(cielo);

  /* ciudad: edificios negros con ventanas verde oliva que se encienden desde el golpe */
  const cityMat = dim => new T.ShaderMaterial({
    uniforms: { uLit: { value: 0 }, uT: { value: 0 }, uDim: { value: dim } },
    vertexShader: 'varying vec3 w;varying vec3 nn;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;nn=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;varying vec3 nn;uniform float uLit,uT,uDim;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){vec3 c=vec3(.01,.014,.01);
        if(abs(nn.y)<.5){float u=abs(nn.z)>.5?w.x:w.z;vec2 g=vec2(u*3.4,w.y*3.8);vec2 ce=floor(g),f=fract(g);
          float win=step(.24,f.x)*step(f.x,.76)*step(.3,f.y)*step(f.y,.74);float r=h(ce+floor(w.z*.7)*7.3);
          float d=length(w.xz-vec2(0.,2.));float on=step(.6,r)*smoothstep(uLit,uLit-4.,d+r*5.);
          float fl=.9+.1*sin(uT*(2.+r*6.)+r*40.);
          c+=win*(vec3(.018,.026,.016)+on*mix(vec3(.24,.36,.2),vec3(.55,.6,.5),step(.93,r))*(.45+.5*r)*fl);
          c+=vec3(.012,.02,.012)*smoothstep(.3,1.,abs(nn.x));}
        else c+=vec3(.02,.03,.02);
        c=mix(c,vec3(.02,.035,.02),smoothstep(2.,16.,-w.z)*.6);
        gl_FragColor=vec4(c*uDim,1.);}`,
  });
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const ciudad = new T.Group(), reflejo = new T.Group(); S.add(ciudad, reflejo);
  const mA = cityMat(1), mB = cityMat(0.5);
  const poner = (x, z, w, d, h) => { const g = new T.BoxGeometry(w, h, d); const a = new T.Mesh(g, mA); a.position.set(x, h / 2, z); ciudad.add(a); const b = new T.Mesh(g, mB); b.position.set(x, h / 2, z); reflejo.add(b); };
  for (let fila = 0; fila < 3; fila++) { let x = -26; while (x < 26) { const w = 1.1 + rnd() * 2.2, z = -4 - fila * 3.5 - rnd() * 1.5, h = 2 + rnd() * (4 + fila * 2.5); poner(x + w / 2, z, w, 1.5 + rnd() * 2, h); x += w + 0.15 + rnd() * 0.5; } }
  reflejo.scale.y = -1;
  /* el charco: espejo de metal translúcido; debajo se ve la ciudad reflejada */
  const suelo = new T.Mesh(new T.PlaneGeometry(90, 50), new T.MeshBasicMaterial({ color: 0x020302, transparent: true, opacity: 0.74 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.z = -2; S.add(suelo);
  const anilloMat = new T.MeshStandardMaterial({ color: 0x9aa39a, metalness: 1, roughness: 0.25, transparent: true, opacity: 0.7 });
  const ondas = [...Array(6)].map(() => { const m = new T.Mesh(new T.TorusGeometry(1, 0.012, 8, 160), anilloMat); m.rotation.x = Math.PI / 2; m.visible = false; S.add(m); return m; });
  const gotitas = [...Array(LITE ? 10 : 18)].map(() => { const m = new T.Mesh(new T.SphereGeometry(1, 24, 16), gota.material); m.visible = false; m.userData = { vx: (Math.random() - 0.5) * 6, vy: 2.5 + Math.random() * 4.5, vz: (Math.random() - 0.5) * 4, r: 0.07 + Math.random() * 0.1 }; S.add(m); return m; });

  const cl = v => Math.max(0, Math.min(1, v)), io = v => v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2, oe = v => 1 - Math.pow(1 - v, 3), mez = (a, b, k) => a + (b - a) * k;
  const movil = () => innerWidth / innerHeight < 1;
  const medir = () => { R.setSize(innerWidth, innerHeight, false); C.aspect = innerWidth / innerHeight; C.fov = movil() ? 62 : (C.aspect < 1.6 ? 46 : 38); C.updateProjectionMatrix(); UC.uRes.value.set(innerWidth, innerHeight); };
  medir(); addEventListener('resize', medir);

  /* sin intro (o con movimiento reducido) la escena empieza ya asentada */
  let t0 = performance.now() - (conIntro && !quieto ? 0 : (LISTO + 3) * 1000), avisado = !conIntro, revelado = !conIntro, golpe = false;
  let k = 0;   /* avance del scroll suavizado */
  const cuadro = ahora => {
    if (!quieto) requestAnimationFrame(cuadro);
    if (document.hidden) return;
    const t = (ahora - t0) / 1000, tt = ahora / 1000;
    U.uT.value = tt;
    const meta = cl(scrollY / (innerHeight * 1.4)); k += (meta - k) * 0.08;
    /* cámara: baja despacio hacia el charco; al hacer scroll mira hacia el cielo */
    const c = io(cl(t / LISTO));
    C.position.set(0, mez(6.2, 3.2, c) + k * 3, mez(24, 19, c));
    C.lookAt(0, mez(6, movil() ? 6 : 4.4, c) + k * 8, 0);
    /* la gota: cae en lágrima, choca y se queda aplastada en el suelo, viva */
    let y, sx = 1, sy = 1;
    if (t < GOLPE) { const q = t / GOLPE; y = 15 - (15 - 0.95) * q * q; U.uGotear.value = 0.9 * q; sy = 1 + 0.25 * q; sx = 1 - 0.1 * q; }
    else {
      const q = t - GOLPE, e = oe(cl(q / 0.45)), reb = Math.exp(-q * 3.2) * Math.sin(q * 14);
      sx = mez(1.4, 1.75, e) + reb * 0.25; sy = mez(0.55, 0.34, e) - reb * 0.12; y = 0.95 * sy * 0.82;
      U.uGotear.value *= 0.85; U.uSalpica.value = Math.max(0, 1 - q * 0.7); U.uFuerza.value = 0.7 + 0.5 * Math.exp(-q * 2);
      if (!golpe) { golpe = true; U.uPunto.value.set(0, 1, 0); if (conIntro) { window.SONIDO?.tocar('explota'); dispatchEvent(new Event('intro-choque')); } }
    }
    grupo.position.set(0, y, 2); grupo.scale.set(1.05 * sx, 1.05 * sy, 1.05 * sx); gota.rotation.set(0, tt * 0.25, 0);
    gotitas.forEach(m => { const d = t - GOLPE; m.visible = d > 0 && d < 1.2; if (!m.visible) return; const u = m.userData; m.position.set(u.vx * d, Math.max(0.03, 0.3 + u.vy * d - 9.8 * d * d), 2 + u.vz * d); m.scale.setScalar(u.r * (1 - d / 1.2)); });
    ondas.forEach((r, i) => { const d = t - (GOLPE + i * 0.2); r.visible = d > 0 && d < 2.2; if (!r.visible) return; r.position.set(0, 0.01, 2); const e = 1.6 + d * 5.5; r.scale.set(e, e, 1); r.material.opacity = 0.7 * (1 - d / 2.2); });
    /* después: el charco respira con ondas lentas que salen de la gota */
    const dm = t > GOLPE ? Math.exp(-(t - GOLPE) * 1.1) : 0;
    reflejo.scale.x = 1 + 0.05 * Math.sin(t * 17) * dm + 0.004 * Math.sin(tt * 1.3); reflejo.position.x = 0.35 * Math.sin(t * 13) * dm;
    [mA, mB].forEach(m => { m.uniforms.uLit.value = cl((t - GOLPE) / 2.2) * 42; m.uniforms.uT.value = tt; });
    UC.uT.value = tt; UC.uGlow.value = Math.exp(-Math.pow((t - GOLPE - 0.1) * 2.5, 2)); UC.uOsc.value = k;
    caja.style.opacity = (1 - 0.5 * k).toFixed(3);
    if (!revelado && t > LISTO) { revelado = true; revelar(); }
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
