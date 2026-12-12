/* Fondo de la casa de moneda: una sola escena WebGL detrás de toda la página que se transforma al bajar.
   0 · portada: metal fundido que fluye despacio; el mouse dobla la luz sobre él, como al inclinar una moneda
   1 · proyectos y servicios: líneas de grabado guilloché que ondulan como una señal, con un leve corrimiento oro/cobre
   2 · contacto: anillos de acuñación con un destello que los recorre
   Es WebGL directo (sin three.js), se dibuja a baja resolución, se pausa si la pestaña no se ve
   y no existe en modo ligero. Con "reducir movimiento" queda quieto: solo cambia de escena al bajar. */
import { $, $$, quieto } from './ui.js';

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision mediump float;
uniform vec2 uRes;uniform float uT,uE;uniform vec2 uM;uniform vec3 uF,uM1,uM2,uM3;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
vec3 metal(float k){return k<.5?mix(uM3,uM2,k*2.):mix(uM2,uM1,(k-.5)*2.);}
/* 0: metal fundido. Una superficie de ruido deformada; su pendiente frente a la luz del mouse da el brillo */
vec3 fundido(vec2 uv,float t){
  vec2 q=uv*1.6;vec2 w=vec2(fbm(q+t*.05),fbm(q+vec2(5.2,1.3)-t*.04));
  float a=fbm(q+2.2*w),e=.012;
  float ax=fbm(q+vec2(e,0)+2.2*w),ay=fbm(q+vec2(0,e)+2.2*w);
  vec3 nr=normalize(vec3((a-ax)/e,(a-ay)/e,.9));
  vec3 l=normalize(vec3(uM*1.2-uv*.4,1.));
  float d=max(dot(nr,l),0.),s=pow(max(dot(reflect(-l,nr),vec3(0,0,1)),0.),18.);
  float vale=smoothstep(.35,.75,a);
  return metal(vale*.7+s*.5)*(.08+d*.22*vale)+uM1*s*.28*vale;
}
/* 1: guilloché que ondula. Varias líneas finas que siguen una onda que viaja; los bordes se corren oro/cobre */
float lineas(vec2 uv,float t,float dx){
  float y=uv.y+dx,v=0.;
  for(int i=0;i<7;i++){float fi=float(i);
    float o=sin(uv.x*(3.+fi*.35)+t*.6+fi*.9)*.16*(1.-abs(uv.x)*.35)+sin(uv.x*11.+t*1.3+fi)*.012;
    float dd=abs(y-o-(fi-3.)*.045);v+=.0022/(dd+.0022)*(.55+.45*sin(fi*1.7+t*.4));}
  return v;
}
vec3 guilloche(vec2 uv,float t){
  float c=lineas(uv,t,0.),c1=lineas(uv,t,.004),c2=lineas(uv,t,-.004);
  vec3 col=uM2*c*.11+uM1*c1*.05+uM3*c2*.08;
  float hueco=smoothstep(.0,.22,length(uv-vec2(sin(t*.3)*.25,0.)));
  return col*hueco*(1.-smoothstep(.55,1.15,abs(uv.x)));
}
/* 2: anillos de acuñación con un destello que gira */
vec3 acunacion(vec2 uv,float t){
  float r=length(uv),a=atan(uv.y,uv.x);
  float anillo=pow(abs(sin(r*62.+sin(a*18.+t*.4)*.6)),40.);
  float barrido=pow(max(cos(a-t*.5),0.),24.);
  float zona=smoothstep(.95,.2,r)*smoothstep(.05,.25,r);
  return (uM3*anillo*.18+uM1*anillo*barrido*.55)*zona;
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;float t=uT;
  float w0=1.-smoothstep(0.,1.,uE),w1=1.-abs(clamp(uE,0.,2.)-1.),w2=smoothstep(1.,2.,uE);
  vec3 col=uF;
  if(w0>.01)col+=fundido(uv+vec2(-.35,0.),t)*w0;
  if(w1>.01)col+=guilloche(uv,t)*w1;
  if(w2>.01)col+=acunacion(uv,t)*w2;
  /* viñeta: los bordes se oscurecen, como el fondo de un estuche */
  col*=1.-.55*smoothstep(.45,1.25,length(uv*vec2(.8,1.)));
  /* grano muy fino, solo sobre el fondo */
  col+=(h(gl_FragCoord.xy+fract(t)*91.)-.5)*.018;
  gl_FragColor=vec4(col,1.);
}`;

/* color CSS (#hex o rgb()) → [r,g,b] de 0 a 1 */
const aRGB = (() => { const c = document.createElement('canvas').getContext('2d');
  return v => { c.fillStyle = '#000'; c.fillStyle = v.trim(); const x = c.fillStyle; if (x[0] === '#') return [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16) / 255); return x.match(/[\d.]+/g).slice(0, 3).map(n => n / 255); }; })();

/* qué escena corresponde a cada sección */
const ESCENA = { inicio: 0, proyectos: 1, servicios: 1, 'sobre-mi': 1.5, stack: 1.5, contacto: 2 };

export function iniciarFondo() {
  if (window.LITE) return;
  const cv = document.createElement('canvas'); cv.className = 'fondo-3d'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
  if (!gl) return;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); } catch (e) { console.warn('Fondo 3D no disponible:', e); return; }
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const pa = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(pa); gl.vertexAttribPointer(pa, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), uRes = U('uRes'), uT = U('uT'), uE = U('uE'), uM = U('uM');
  const uCol = { uF: U('uF'), uM1: U('uM1'), uM2: U('uM2'), uM3: U('uM3') };
  document.body.prepend(cv);

  /* colores de la paleta activa */
  const pintar = () => { const cs = getComputedStyle(document.documentElement);
    for (const [u, v] of [['uF', '--fondo'], ['uM1', '--m1'], ['uM2', '--m2'], ['uM3', '--m3']]) gl.uniform3fv(uCol[u], aRGB(cs.getPropertyValue(v))); };
  pintar(); addEventListener('paleta', () => setTimeout(() => { pintar(); dibujar(); }, 30));

  /* tamaño: arranca en alta resolución (nítido en pantallas 2K/4K) y, si la tarjeta de video tarda,
     baja sola hasta que cada cuadro cueste menos de ~5 ms. En celulares empieza más bajo y va a ~20 cuadros. */
  const dpr = Math.min(devicePixelRatio || 1, 2), PASO = window.TOUCH ? 48 : 32;
  let ESC = Math.min(window.TOUCH ? 0.6 : dpr, 2560 / innerWidth), pruebas = 0;
  const ajustar = () => {
    if (pruebas > 8) return; pruebas++;
    const t = performance.now(); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); const ms = performance.now() - t;
    if (ms > 5 && ESC > 0.4) { ESC = Math.max(0.4, ESC * 0.75); medir(); }
  };
  const medir = () => { const w = Math.max(1, Math.round(innerWidth * ESC)), hh = Math.max(1, Math.round(innerHeight * ESC)); cv.width = w; cv.height = hh; gl.viewport(0, 0, w, hh); gl.uniform2f(uRes, w, hh); };
  medir(); addEventListener('resize', () => { medir(); dibujar(); });

  /* escena según el scroll: la sección que ocupa el centro de la pantalla, mezclada con la siguiente */
  const secciones = $$('#inicio, main > .seccion').filter(s => s.id in ESCENA);
  const objetivo = () => {
    const c = innerHeight / 2;
    for (let i = 0; i < secciones.length; i++) {
      const r = secciones[i].getBoundingClientRect();
      if (r.bottom > c) { const a = ESCENA[secciones[i].id], sig = secciones[i + 1] ? ESCENA[secciones[i + 1].id] : a;
        const k = Math.min(1, Math.max(0, (c - (r.bottom - innerHeight * 0.5)) / (innerHeight * 0.5)));   /* último medio alto: transición */
        return a + (sig - a) * k; }
    }
    return 2;
  };
  let e = objetivo(), eObj = e, mx = 0.4, my = 0.3, mxs = mx, mys = my;
  addEventListener('scroll', () => { eObj = objetivo(); if (quieto) { e = eObj; dibujar(); } }, { passive: true });
  if (!quieto) addEventListener('pointermove', ev => { mx = ev.clientX / innerWidth - 0.5; my = 0.5 - ev.clientY / innerHeight; }, { passive: true });

  const t0 = performance.now();
  function dibujar(ahora = performance.now()) {
    gl.uniform1f(uT, quieto ? 12 : (ahora - t0) / 1000); gl.uniform1f(uE, e); gl.uniform2f(uM, mxs, mys);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  if (quieto) { dibujar(); return; }

  /* bucle a ~30 cuadros: el fondo se mueve despacio y así deja casi toda la potencia a la medalla */
  let ult = 0, vivo = !document.hidden;
  document.addEventListener('visibilitychange', () => { vivo = !document.hidden; if (vivo) requestAnimationFrame(cuadro); });
  function cuadro(ahora) {
    if (!vivo) return;
    requestAnimationFrame(cuadro);
    if (ahora - ult < PASO) return; ult = ahora;
    e += (eObj - e) * 0.08; mxs += (mx - mxs) * 0.05; mys += (my - mys) * 0.05;
    dibujar(ahora); if (pruebas <= 8) ajustar();
  }
  requestAnimationFrame(cuadro);
  cv.classList.add('on');
}

/* columna de monedas a la derecha: una por sección; la activa se llena de metal */
export function iniciarMonedasAvance() {
  const ids = ['inicio', 'proyectos', 'servicios', 'sobre-mi', 'stack', 'contacto'];
  const nombres = { inicio: 'Inicio', proyectos: 'Proyectos', servicios: 'Servicios', 'sobre-mi': 'Sobre mí', stack: 'Herramientas', contacto: 'Contacto' };
  const nav = document.createElement('nav'); nav.className = 'avance-monedas'; nav.setAttribute('aria-label', 'Avance por secciones');
  /* regla vertical: una raya por sección y una línea que se llena con el avance */
  nav.innerHTML = '<span class="am-pista" aria-hidden="true"><span class="am-lleno"></span></span>' +
    ids.map((id, i) => `<a href="#${id}" aria-label="${nombres[id]}"><span class="am-nombre"><i>${String(i + 1).padStart(2, '0')}</i>${nombres[id]}</span><span class="am-raya" aria-hidden="true"></span></a>`).join('');
  document.body.append(nav);
  const lleno = nav.querySelector('.am-lleno'); let pend = false;
  const llenar = () => { pend = false; const k = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight); lleno.style.transform = `scaleY(${Math.min(1, Math.max(0, k)).toFixed(4)})`; };
  addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(llenar); } }, { passive: true }); llenar();
  const por = new Map([...nav.querySelectorAll('a')].map(a => [a.getAttribute('href').slice(1), a]));
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    por.forEach(a => { a.classList.remove('activa'); a.removeAttribute('aria-current'); });
    const a = por.get(en.target.id); a.classList.add('activa'); a.setAttribute('aria-current', 'true');
  }), { rootMargin: '-45% 0px -50% 0px' });
  ids.forEach(id => { const s = document.getElementById(id); if (s) io.observe(s); });
}
