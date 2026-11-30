/* Ratón, dedo, inclinación, tamaño, foco de la lámpara y caída del hero */
import { G } from './estado.js';
import { C, R, T, still, touch } from './01-escena.js';
import { rnd } from './02-materiales.js';
import { HEROES, shots, tools } from './04-objetos.js';
import { CHAP, VMAIN } from './05-mundos.js';
import { applyOff, frame, hud, layout, target, tgt } from './07-camara.js';
/* ---------- entrada: ratón, dedo, inclinación, tamaño ---------- */
let mx=0,my=0,hasMouse=false;const ndc=new T.Vector2(),ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3();
let sx=0,sy2=0,lastTouch=-1e9;
addEventListener('mousemove',e=>{if(touch)return;mx=e.clientX/innerWidth*2-1;my=-(e.clientY/innerHeight*2-1);sx=mx;sy2=my;hasMouse=true},{passive:true});
const onT=e=>{const p=e.touches&&e.touches[0];if(!p)return;mx=p.clientX/innerWidth*2-1;my=-(p.clientY/innerHeight*2-1);lastTouch=performance.now()};
addEventListener('touchstart',onT,{passive:true});addEventListener('touchmove',onT,{passive:true});
addEventListener('deviceorientation',e=>{if(e.gamma!=null)sx=Math.max(-1,Math.min(1,e.gamma/28))},{passive:true});
frame();layout();addEventListener('load',layout);if(document.fonts)document.fonts.ready.then(layout);
{let lw=innerWidth,lh=innerHeight,tm;addEventListener('resize',()=>{clearTimeout(tm);tm=setTimeout(()=>{if(innerWidth===lw&&Math.abs(innerHeight-lh)<150)return;lw=innerWidth;lh=innerHeight;C.aspect=lw/lh;R.setSize(lw,lh);if(G.fx){G.fx.comp.setSize(lw,lh);G.fx.fin.uniforms.uRes.value.set(lw,lh)}frame();layout()},120)})}
target(scrollY);G.cur.f.copy(tgt.f);G.cur.az=tgt.az;G.cur.el=tgt.el;G.cur.d=tgt.d;G.cur.cen=tgt.cen||0;applyOff(G.cur.cen);

/* ---------- scroll suave con inercia (Lenis, se carga más abajo) ----------
   Lenis avanza dentro del mismo bucle que mueve la cámara, así scroll y toma van en el mismo cuadro.
   Solo con ratón/trackpad (el dedo ya tiene su inercia) y nunca con prefers-reduced-motion. */
G.lenis=null;

/* ---------- la lámpara responde al contenido: al pasar por una tarjeta alumbra su objeto ---------- */
let focus=null;const fpos=new T.Vector3();
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
 const key={};tools.forEach(o=>{if(o.userData.key)key[o.userData.key]=o});
 const first=sel=>{const s=shots.find(x=>x.sel===sel);if(!s||!s.obj)return null;return tools.includes(s.obj)?s.obj:s.obj.children.find(c=>tools.includes(c))};
 document.querySelectorAll('section .card').forEach(card=>{const sec=card.closest('section');if(!sec)return;const tx=card.textContent;
  const o=sec.id==='projects'?(/Olorosos/.test(tx)?key.rack:/Tk Play/.test(tx)?key.tk:/Triki Radar/.test(tx)?key.radar:/Optimizador/.test(tx)?key.opt:/Agenda de citas/.test(tx)?key.agenda:/Panel de administraci/.test(tx)?key.admin:/Este portafolio/.test(tx)?key.site:null):first('#'+sec.id);if(!o)return;
  const pick=()=>{let c=o;while(c&&!CHAP.includes(c))c=c.parent;return c&&VMAIN[G.worldName]&&VMAIN[G.worldName].get(c)||o};card.addEventListener('pointerenter',()=>{focus=pick()});card.addEventListener('pointerleave',()=>{focus=null})})}

/* ---------- el hero se arma: las piezas caen sobre la mesa una tras otra ---------- */
const bounce=x=>{const n=7.5625,d=2.75;return x<1/d?n*x*x:x<2/d?n*(x-=1.5/d)*x+.75:x<2.5/d?n*(x-=2.25/d)*x+.9375:n*(x-=2.625/d)*x+.984375};
G.dropT=-1;const dropOn=!still&&scrollY<innerHeight*.5;
if(dropOn)HEROES[G.worldName].drop.forEach((o,i)=>{o.userData.drop={i,ox:rnd(-3,3),oy:rnd(7,11),oz:rnd(-3,3),rx:rnd(-2,2),rz:rnd(-2,2)}});
hud.classList.toggle('pre',dropOn);
export { bounce, dropOn, focus, fpos, hasMouse, hit, lastTouch, mx, my, ndc, plane, ray, sx, sy2 };
