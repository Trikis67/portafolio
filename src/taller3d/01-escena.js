/* Renderizador, escena, cámara, entorno y nitidez (pixel ratio) */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { reduced } from '../app/principal.js';
const cv=document.getElementById('bg'),H=document.documentElement;

/* Color correcto (Fase 2): los colores hex son sRGB y se convierten a lineal (ColorManagement de three, activo por defecto);
   salida sRGB con tono ACES. Las tablas de cada mundo siguen escritas en las unidades de antes: luzLegada() las pasa a
   unidades físicas (×π, y la lámpara compensa su caída con la distancia) y KL ajusta el conjunto al color lineal. */
const KL=1,ENV=.3,EXPO=1.08;   /* calibrados contra los 9 mundos: entorno .3 evita que los metales se quemen con el HDRI */
function luzLegada(l,k=Math.PI){let v=l.intensity;Object.defineProperty(l,"intensity",{get:()=>v*k*KL,set:x=>{v=x},configurable:true});return l}
const T=THREE,TAU=Math.PI*2,touch=!!window.TOUCH,lite=!!window.LITE||touch,still=reduced;
const R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:!lite,powerPreference:'high-performance'});
/* nitidez: hasta 2× en escritorio y 1.75× en táctil; si el equipo no da, baja por pasos (2 → 1.5 → 1.25) y se recupera sola */
const DPR_MAX=Math.min(devicePixelRatio||1,touch?1.75:lite?1:2),DPR_STEPS=[DPR_MAX].concat([1.5,1.25].filter(p=>p<DPR_MAX));
R.setPixelRatio(DPR_STEPS[0]);R.setSize(innerWidth,innerHeight);
R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=EXPO;
/* sombras suaves: desde r186 PCFShadowMap filtra con shadow.radius (se fija en la lámpara) */
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
H.classList.add('has3d');
const S=new T.Scene(),C=new T.PerspectiveCamera(40,innerWidth/innerHeight,1,220),MAXA=R.capabilities.getMaxAnisotropy();

/* Luz de entorno: RoomEnvironment al instante (liviano, se genera en la GPU); en escritorio, 16-pbr.js lo cambia por el HDRI
   de interior cálido "Art Studio" (Poly Haven, CC0) cuando termina de descargarse. */
{const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=ENV;pm.dispose()}
export { C, DPR_STEPS, ENV, H, MAXA, R, S, T, TAU, lite, luzLegada, still, touch };
/* diagnóstico: con ?debug3d en la URL se expone la escena (para contar mallas y revisar objetos); sin el parámetro no hace nada */
if(new URLSearchParams(location.search).has('debug3d'))window.__taller={S,C,R,T};
