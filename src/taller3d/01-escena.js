/* Renderizador, escena, cámara, entorno y nitidez (pixel ratio) */
import * as THREE from 'three';
import { reduced } from '../app/principal.js';
const cv=document.getElementById('bg'),H=document.documentElement;

const T=THREE,TAU=Math.PI*2,touch=!!window.TOUCH,lite=!!window.LITE||touch,still=reduced;
const R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:!lite,powerPreference:'high-performance'});
/* nitidez: hasta 2× en escritorio y 1.75× en táctil; si el equipo no da, baja por pasos (2 → 1.5 → 1.25) y se recupera sola */
const DPR_MAX=Math.min(devicePixelRatio||1,touch?1.75:lite?1:2),DPR_STEPS=[DPR_MAX].concat([1.5,1.25].filter(p=>p<DPR_MAX));
R.setPixelRatio(DPR_STEPS[0]);R.setSize(innerWidth,innerHeight);
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
H.classList.add('has3d');
const S=new T.Scene(),C=new T.PerspectiveCamera(40,innerWidth/innerHeight,1,220),MAXA=R.capabilities.getMaxAnisotropy();

/* Reflejos para los metales: un cuarto simple con tres ventanas de luz */
{const pm=new T.PMREMGenerator(R),es=new T.Scene();
 es.add(new T.Mesh(new T.BoxGeometry(20,10,20),new T.MeshBasicMaterial({color:0x3a2c1e,side:T.BackSide})));
 [[0,4.9,0,12,.1,6,0xfff0d8,3],[-9.9,2,0,.1,4,8,0xffe2b8,1.6],[9.9,1,3,.1,3,5,0xd8e4ff,1.2]].forEach(([x,y,z,w,h,d,c,k])=>{
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k)}));m.position.set(x,y,z);es.add(m)});
 S.environment=pm.fromScene(es,.04).texture;pm.dispose()}
export { C, DPR_STEPS, H, MAXA, R, S, T, TAU, lite, still, touch };
