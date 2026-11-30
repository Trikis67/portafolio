/* Renderizador, escena, cámara, entorno y nitidez (pixel ratio) */
import * as THREE from 'three';
import { reduced } from '../app/principal.js';
const cv=document.getElementById('bg'),H=document.documentElement;

/* Fase 1 (three 0.187): mismo aspecto que en r128. Desde r152 los colores hex se tratan como sRGB y desde r155 las luces
   usan unidades físicas; aquí se conserva el comportamiento anterior (la Fase 2 corrige color y luz a propósito). */
THREE.ColorManagement.enabled=false;
function luzLegada(l,k=Math.PI){let v=l.intensity;Object.defineProperty(l,"intensity",{get:()=>v*k,set:x=>{v=x},configurable:true});return l}
const T=THREE,TAU=Math.PI*2,touch=!!window.TOUCH,lite=!!window.LITE||touch,still=reduced;
const R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:!lite,powerPreference:'high-performance'});
/* nitidez: hasta 2× en escritorio y 1.75× en táctil; si el equipo no da, baja por pasos (2 → 1.5 → 1.25) y se recupera sola */
const DPR_MAX=Math.min(devicePixelRatio||1,touch?1.75:lite?1:2),DPR_STEPS=[DPR_MAX].concat([1.5,1.25].filter(p=>p<DPR_MAX));
R.setPixelRatio(DPR_STEPS[0]);R.setSize(innerWidth,innerHeight);
R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;   /* PCFSoftShadowMap ya no existe en three 0.187 */
H.classList.add('has3d');
const S=new T.Scene(),C=new T.PerspectiveCamera(40,innerWidth/innerHeight,1,220),MAXA=R.capabilities.getMaxAnisotropy();

/* Reflejos para los metales: un cuarto simple con tres ventanas de luz */
{const pm=new T.PMREMGenerator(R),es=new T.Scene();
 es.add(new T.Mesh(new T.BoxGeometry(20,10,20),new T.MeshBasicMaterial({color:0x3a2c1e,side:T.BackSide})));
 [[0,4.9,0,12,.1,6,0xfff0d8,3],[-9.9,2,0,.1,4,8,0xffe2b8,1.6],[9.9,1,3,.1,3,5,0xd8e4ff,1.2]].forEach(([x,y,z,w,h,d,c,k])=>{
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k)}));m.position.set(x,y,z);es.add(m)});
 S.environment=pm.fromScene(es,.04).texture;S.environmentIntensity=.5;   /* el PMREM de three 0.187 refleja más que el de r128: .5 iguala el brillo */pm.dispose()}
export { C, DPR_STEPS, H, MAXA, R, S, T, TAU, lite, luzLegada, still, touch };
