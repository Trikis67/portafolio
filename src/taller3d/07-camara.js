/* Cámara por scroll: llaves de cada toma, encuadre y HUD */
import { G } from './estado.js';
import { C, H, T } from './01-escena.js';
import { HEROES, shots } from './04-objetos.js';
/* ---------- llaves de scroll: en qué punto de la página empieza cada toma ---------- */
let keys=[];G.mob=false;let pageH=0;let finY0=1e9;let finY1=1e9;G.cur=undefined;var tgt;const fv=new T.Vector3();
let offC=-1;function frame(){G.mob=innerWidth<760;offC=-1;applyOff(G.cur?G.cur.cen:0)}
/* desplaza el centro de la imagen: el objeto queda a la derecha (escritorio) o arriba (celular), el texto al otro lado; en el final, centrado */
function applyOff(c){const W=innerWidth,Hh=innerHeight;offC=c;C.setViewOffset(W,Hh,G.mob?0:-W*.2*(1-c),G.mob?Hh*.1*(1-c):0,W,Hh);C.updateProjectionMatrix()}
function layout(){pageH=H.scrollHeight;{const fn=document.getElementById('final');if(fn){finY0=fn.offsetTop;finY1=finY0+fn.offsetHeight}}const vh=innerHeight,max=Math.max(1,pageH-vh);
 CAR.clear();keys=shots.map(s=>{const el=document.querySelector(s.sel);if(!el||!el.offsetParent&&el.tagName!=='FOOTER')return null;
  if(G.mob&&el.closest('.proy-carril')){const p=el.closest('.prj');if(p&&!CAR.has(p))CAR.set(p,s);return null}   /* celular: los recortes del carrusel no tienen toma propia; la del proyecto activo la toma #projects */
  const top=el.getBoundingClientRect().top+scrollY,k=s.sel==='#hero'?0:s.sel==='#final'?Math.min(max,top-vh*.15):Math.min(max,Math.max(0,top-vh*.42));
  const sec=el.closest('section'),eb=sec&&sec.querySelector('.eyebrow'),h3=el.matches('.card')&&el.querySelector('h3');
  const lab=(h3?h3.textContent:eb?eb.textContent:'').replace(/\s+/g,' ').trim();return {s,k,el,sec,lab}}).filter(Boolean).sort((a,b)=>a.k-b.k);
 for(let i=1;i<keys.length;i++)if(keys[i].k<=keys[i-1].k+40)keys[i].k=keys[i-1].k+40;buildIndex()}
/* carrusel de proyectos (celular): proyecto activo -> su toma */
const CAR=new Map();
function pose(key,out){let s=key.s;if(G.mob&&s.sel==='#projects'&&window.__proyActivo&&CAR.has(window.__proyActivo))s=CAR.get(window.__proyActivo);if(s.obj){s.obj.getWorldPosition(fv);out.f.copy(fv)}else out.f.copy(s.f);out.f.y+=s.fy;out.f.x+=s.fx||0;out.cen=s.cen||0;out.az=s.az;out.el=s.el;out.d=G.mob?s.d*(innerWidth/innerHeight<.6?1.8:1.4):s.d;return out}
const P0={f:new T.Vector3()},P1={f:new T.Vector3()};G.cur={f:new T.Vector3(),az:.12,el:.98,d:13.2,cen:0},tgt={f:new T.Vector3()};let curKey=0,hold=1;
const sstep=x=>x<=0?0:x>=1?1:x*x*x*(x*(x*6-15)+10);
function target(y){if(!keys.length)return;let i=0;while(i<keys.length-1&&y>=keys[i+1].k)i++;curKey=i;
 if(i>=keys.length-1){pose(keys[i],tgt);hold=1;return}
 tgt.cen=0;
 const s=(y-keys[i].k)/(keys[i+1].k-keys[i].k),u=sstep((s-.45)/.55);hold=1-u;
 pose(keys[i],P0);pose(keys[i+1],P1);tgt.f.lerpVectors(P0.f,P1.f,u);
 let da=P1.az-P0.az;tgt.az=P0.az+da*u+(Math.min(s,.45)-.22)*.35*(1-u);   /* mientras lees, la cámara gira un poco alrededor del objeto */
 tgt.el=P0.el+(P1.el-P0.el)*u;tgt.cen=P0.cen+(P1.cen-P0.cen)*u;tgt.d=P0.d+(P1.d-P0.d)*u+Math.sin(u*Math.PI)*3.2}   /* a medio viaje se aleja: travelling */

/* ---------- interfaz de datos (HUD): etiquetas del hero, etiqueta del capítulo, índice y aviso ---------- */
const hud=document.createElement('div');hud.id='hud';hud.setAttribute('aria-hidden','true');
hud.innerHTML='<svg class="hud-l"><polyline/></svg><div class="hud-tag"><i></i><span></span></div><div class="hud-hint">Desliza para descubrir<b></b></div>';document.body.append(hud);
const hudLine=hud.querySelector('polyline'),tag=hud.querySelector('.hud-tag'),tagT=tag.querySelector('span'),hint=hud.querySelector('.hud-hint');
const stats=[...document.querySelectorAll('.stats > div')].map(d=>({n:(d.querySelector('[data-n]')||{}).dataset?.n||'',t:(d.querySelector('small')||{}).textContent||''}));
let anchors=[];function buildAnchors(w){anchors.forEach(a=>a.el.remove());anchors=HEROES[w].anc.slice(0,stats.length).map(([o,x,y,z],i)=>{const el=document.createElement('div');el.className='hud-lb';
 el.innerHTML=`<i></i><b>${String(stats[i].n).padStart(2,'0')}</b><span>${stats[i].t}</span>`;hud.append(el);return {o,off:new T.Vector3(x,y,z),el}})}
const idx=document.createElement('div');idx.id='chap';idx.setAttribute('role','navigation');idx.setAttribute('aria-label','Capítulos');document.body.append(idx);
/* índice por capítulo: varias secciones pueden formar un capítulo (data-cap = id de su primera sección) */
const CAPS={hero:['01','Portada'],projects:['02','Proyectos'],servicios:['03','Servicios'],about:['04','Sobre mí'],experiencia:['05','Trayectoria'],tarjeta:['06','Extras'],contact:['07','Contacto']};
const capOf=sec=>sec?(sec.dataset.cap||sec.id):'';
function buildIndex(){const seen=new Set();idx.replaceChildren();keys.forEach((k,i)=>{const c=capOf(k.sec);if(!c||seen.has(c)||c==='final')return;seen.add(c);
 const a=document.createElement('a');a.href='#'+c;const [n,t]=CAPS[c]||[(k.sec.querySelector('.eyebrow i')||{}).textContent||'·',k.lab.replace(/^.*?—\s*/,'')];a.innerHTML=`<b>${n}</b><span>${t}</span>`;a.dataset.sec=c;idx.append(a)})}
const vp=new T.Vector3(),toScreen=(v,o)=>{vp.copy(v).project(C);o.x=(vp.x*.5+.5)*innerWidth;o.y=(-vp.y*.5+.5)*innerHeight;o.z=vp.z;return o},sp={};
export { anchors, applyOff, buildAnchors, curKey, finY0, finY1, frame, hint, hold, hud, hudLine, idx, keys, layout, offC, sp, tag, tagT, target, tgt, toScreen };
