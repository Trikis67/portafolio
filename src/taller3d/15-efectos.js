/* Posprocesado por mundo y scroll con Lenis */
import { G } from './estado.js';
import { C, H, R, S, T, lite, still, touch } from './01-escena.js';
import { lamp } from './03-mesa.js';
import { loop } from './13-bucle.js';
G.fxWorld=fxWorld;G.fxOff=fxOff;

/* ---------- EFECTOS DE IMAGEN por mundo (solo computadoras con buena tarjeta gráfica) ----------
   Escena → brillo (bloom) → paso final propio: tono ACES + sRGB una sola vez y luego el efecto del mundo
   (taller: viñeta cálida y grano · cine: brillo dorado, parpadeo y grano · computadora: CRT · hacker: neón, escaneo y separación de color) */
G.fx=null;
const FXB={kraft:.12,cine:.25,pc:.1,hacker:.5,oeste:.2},FXM={kraft:0,cine:1,pc:2,hacker:3,oeste:4};
function fxWorld(w){if(!G.fx)return;G.fx.fin.uniforms.uMode.value=FXM[w]||0;G.fx.bloom.strength=FXB[w]||.2}
function fxOff(){if(!G.fx)return;G.fx.on=false;R.toneMapping=T.ACESFilmicToneMapping;console.info('Taller 3D: efectos apagados para mantener la fluidez')}
const loadJS=u=>new Promise((ok,ko)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=ko;document.head.append(s)});
/* Lenis: rueda/trackpad con inercia; se apaga si el sistema pide menos movimiento. Si no carga, queda el scroll nativo */
if(!touch&&!still)loadJS('https://cdn.jsdelivr.net/npm/lenis@1.3.26/dist/lenis.min.js').then(()=>{if(typeof Lenis==='undefined')return;
 G.lenis=new Lenis({autoRaf:false,lerp:.1,wheelMultiplier:1,anchors:true,allowNestedScroll:true,
  virtualScroll:e=>!(e.event&&e.event.ctrlKey)&&!H.classList.contains('bb')&&!document.body.classList.contains('doomon')&&!H.classList.contains('visor-on')});   /* durante el Big Bang y el Doom, scroll nativo */
 matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',e=>{if(e.matches&&G.lenis){G.lenis.destroy();G.lenis=null}})}).catch(()=>{});
if(!touch&&!lite&&R.capabilities.isWebGL2!==false){
 /* los pases de r128 como módulos (antes se cargaban de un CDN sobre el THREE global); solo se descargan aquí */
 (async()=>{try{const [{EffectComposer},{RenderPass},{ShaderPass},{UnrealBloomPass}]=await Promise.all([
   import('three/examples/jsm/postprocessing/EffectComposer.js'),import('three/examples/jsm/postprocessing/RenderPass.js'),
   import('three/examples/jsm/postprocessing/ShaderPass.js'),import('three/examples/jsm/postprocessing/UnrealBloomPass.js')]);
  const P={EffectComposer,RenderPass,ShaderPass,UnrealBloomPass};const W=innerWidth,Hh=innerHeight,rt=T.WebGLMultisampleRenderTarget?new T.WebGLMultisampleRenderTarget(W,Hh,{type:T.HalfFloatType,format:T.RGBAFormat}):new T.WebGLRenderTarget(W,Hh,{type:T.HalfFloatType,format:T.RGBAFormat});if(rt.samples!==undefined)rt.samples=4;
  lamp.shadow.mapSize.set(2048,2048);if(lamp.shadow.map){lamp.shadow.map.dispose();lamp.shadow.map=null}
  const comp=new P.EffectComposer(R,rt);comp.setPixelRatio(R.getPixelRatio());comp.setSize(W,Hh);comp.addPass(new P.RenderPass(S,C));
  const bloom=new P.UnrealBloomPass(new T.Vector2(W,Hh),.2,.35,2)/* umbral 2 (antes 1.35): el bloom de three 0.187 difumina más; así iguala a r128 */;comp.addPass(bloom);
  const fin=new P.ShaderPass({uniforms:{tDiffuse:{value:null},uTime:{value:0},uMode:{value:0},uRes:{value:new T.Vector2(W,Hh)},uExp:{value:.94}},
   vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
   fragmentShader:`uniform sampler2D tDiffuse;uniform float uTime;uniform int uMode;uniform vec2 uRes;uniform float uExp;varying vec2 vUv;
    vec3 aces(vec3 x){x*=uExp;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));}
    float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec2 uv=vUv;
     vec4 base=texture2D(tDiffuse,uv);vec3 col=base.rgb;
     if(uMode==3){float o=.0011;col=vec3(texture2D(tDiffuse,uv+vec2(o,0.)).r,col.g,texture2D(tDiffuse,uv-vec2(o,0.)).b);}
     col=srgb(aces(col));vec2 q=vUv-.5;float vig=smoothstep(.9,.25,length(q*vec2(1.05,1.)));float g=hash(floor(vUv*uRes)+fract(uTime*7.)*91.)-.5;
     if(uMode==0){col=mix(col,col*vec3(1.03,.99,.93),.5);col*=mix(.88,1.,vig);col+=g*.022;}
     else if(uMode==1){col=mix(col,col*vec3(1.05,.98,.9),.45);col*=mix(.74,1.,vig);col+=g*.035;col*=.992+.008*sin(uTime*46.);}
     else if(uMode==2){col*=.985+.015*sin(vUv.y*uRes.y*1.5708);col*=mix(.94,1.,vig);}
     else if(uMode==3){col*=.94+.06*sin(vUv.y*uRes.y*1.5708);col*=mix(.78,1.,vig);col+=g*.02;}
     else{float l=dot(col,vec3(.299,.587,.114));col=mix(col,vec3(l)*vec3(1.1,.96,.8),.16);col*=vec3(1.03,1.,.94);col*=mix(.8,1.,vig);col+=g*.03;}
     gl_FragColor=vec4(col,base.a);}`});
  comp.addPass(fin);G.fx={comp,bloom,fin,on:true,t0:performance.now(),bad:0};R.toneMapping=T.NoToneMapping;fxWorld(G.worldName);
 }catch(e){console.warn('Taller 3D: efectos no disponibles',e)}})()}
loop();
