/* Mapa del final: la mesa completa como índice del recorrido */
import { G } from './estado.js';
import { C, S, T } from './01-escena.js';
import { tools, world } from './04-objetos.js';
import { CHAP, VMAIN } from './05-mundos.js';
import { MH } from './06-guardian.js';
import { hud, keys, sp, toScreen } from './07-camara.js';
import { focus, fpos, ndc, ray } from './10-entrada.js';
/* ---------- FINAL: la mesa completa como mapa del recorrido (se puede tocar para volver a cada capítulo) ---------- */
const mapEls=[],ROUTE_COL={kraft:0x5a4530,cine:0xe6b450,pc:0x0a58ca,hacker:0x39ff88,oeste:0x8e2a1a};
const mapCap=document.createElement('div');mapCap.className='map-cap';hud.append(mapCap);
const CAPS={kraft:'Fin del recorrido · toca una pieza para volver',cine:'FIN · Gracias por ver',pc:'¿Qué programa desea abrir?',hacker:'> conexión finalizada. elige un nodo_',oeste:'Fin del camino, forastero · elige una parada'};
const clusterOf=o=>{while(o&&o.parent!==world)o=o.parent;return o};
let route=null,routePulse=null,routeCurve=null,mapHover=null;
function buildMap(){mapEls.forEach(m=>m.el.remove());mapEls.length=0;const seen=new Set(),pts=[];
 keys.forEach(k=>{if(!k.sec||k.sec.id==='final'||!k.s.obj)return;const cl=clusterOf(k.s.obj);if(!cl||seen.has(cl))return;seen.add(cl);
  const ci=CHAP.indexOf(cl),num=String(mapEls.length).padStart(2,'0'),name=cl===MH?'Guardián':ci<0?'Inicio':['Olorosos','Optimizador','Panel admin','Este portafolio','Servicios','Sobre mí','Stack','Trayectoria','Formación','Tu orden','Tarjeta','Estado','Contacto'][ci];
  const el=document.createElement('a');el.className='map-lb';el.href='#'+k.sec.id;el.innerHTML=`<i></i><b>${num}</b><span>${name}</span><em>10.0.0.${mapEls.length+2}</em>`;hud.append(el);
  const m={el,cl,sec:k.sec,k:k.k};el.addEventListener('click',e=>{e.preventDefault();goMap(m)});el.addEventListener('pointerenter',()=>{mapHover=m});el.addEventListener('pointerleave',()=>{if(mapHover===m)mapHover=null});
  mapEls.push(m);pts.push(new T.Vector3(cl.position.x,.08,cl.position.z))});
 if(route){S.remove(route);route.geometry.dispose()}if(pts.length<2)return;
 routeCurve=new T.CatmullRomCurve3(pts);const g=new T.BufferGeometry().setFromPoints(routeCurve.getPoints(pts.length*24));
 route=new T.Line(g,new T.LineDashedMaterial({color:ROUTE_COL.kraft,dashSize:.9,gapSize:.55,transparent:true,opacity:0}));route.computeLineDistances();S.add(route);
 if(!routePulse){routePulse=new T.Mesh(new T.SphereGeometry(.45,16,12),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0}));S.add(routePulse)}}
function goMap(m){document.body.classList.remove('finale');const top=Math.max(0,m.k+2);if(G.lenis)G.lenis.scrollTo(top,{duration:1.6});else window.scrollTo({top,behavior:'smooth'})}
/* clic sobre la mesa: se lanza un rayo y se va al capítulo del objeto tocado */
const visibleUp=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
function pickMap(cx,cy){ndc.set(cx/innerWidth*2-1,-(cy/innerHeight*2-1));ray.setFromCamera(ndc,C);const hits=ray.intersectObjects(world.children,true);
 for(const h of hits){if(!visibleUp(h.object))continue;const cl=clusterOf(h.object);const m=mapEls.find(x=>x.cl===cl);if(m)return m}return null}
let mapMoveT=0;
addEventListener('pointermove',e=>{if(!document.body.classList.contains('finale')||e.target.closest&&e.target.closest('.map-lb,a,button'))return;const n=performance.now();if(n-mapMoveT<60)return;mapMoveT=n;
 const m=pickMap(e.clientX,e.clientY);mapHover=m;document.body.classList.toggle('map-pt',!!m);const r=document.getElementById('cr');if(r)r.classList.toggle('h',!!m)},{passive:true});
addEventListener('click',e=>{if(!document.body.classList.contains('finale')||e.target.closest&&e.target.closest('a,button,input,textarea,#term,#wpick'))return;const m=pickMap(e.clientX,e.clientY);if(m)goMap(m)});
function mapFrame(now,vis){const w=G.worldName;if(route){route.material.color.set(ROUTE_COL[w]);route.material.opacity=vis*(w==='hacker'?.9:.7);route.visible=vis>.01;
  routePulse.visible=vis>.01;routePulse.material.color.set(ROUTE_COL[w]);routePulse.material.opacity=vis;const u=(now/1e3*.045)%1;routeCurve.getPointAt(u,routePulse.position);routePulse.position.y=.5;
  const sc=w==='hacker'?1:w==='cine'?1.2:.8;routePulse.scale.setScalar(sc*(1+.25*Math.sin(now/180)))}
 hud.style.setProperty('--mv',vis.toFixed(3));if(mapCap.dataset.w!==w){mapCap.dataset.w=w;mapCap.textContent=CAPS[w]}
 if(vis<.01)return;mapEls.forEach(m=>{m.cl.getWorldPosition(G.tmp);G.tmp.y=2.2;toScreen(G.tmp,sp);m.el.style.transform=`translate(${sp.x.toFixed(1)}px,${sp.y.toFixed(1)}px)`;m.el.classList.toggle('on',mapHover===m)});
 if(mapHover&&!focus){const mm=VMAIN[G.worldName]&&VMAIN[G.worldName].get(mapHover.cl)||mapHover.cl.userData.base&&mapHover.cl.userData.base.find(o=>tools.includes(o));if(mm){mm.getWorldPosition(fpos);fpos.y=0;G.lampT.lerp(fpos,.12)}}}
G.mapKeys=null;
export { buildMap, mapFrame };
