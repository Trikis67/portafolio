/* Bucle de animación y calidad adaptativa */
import { G } from './estado.js';
import { C, DPR_STEPS, H, R, S, T, lite, still, touch } from './01-escena.js';
import { ease } from './02-materiales.js';
import { lamp } from './03-mesa.js';
import { HEROES, leds, needles, spinners, tools, world } from './04-objetos.js';
import { HEROSET, mascotFrame, pvFrame } from './06-guardian.js';
import { anchors, applyOff, curKey, finY0, finY1, hint, hold, hud, hudLine, idx, keys, layout, offC, sp, tag, tagT, target, tgt, toScreen } from './07-camara.js';
import { DN, bang, bt, dust } from './08-bigbang.js';
import { bounce, dropOn, focus, fpos, hasMouse, hit, lastTouch, mx, my, ndc, plane, ray, sx, sy2 } from './10-entrada.js';
import { buildMap, mapFrame } from './11-mapa.js';
import { draw } from './12-fxaa.js';
/* ---------- bucle ---------- */
G.lampT=new T.Vector3(2,0,-1);const wp=new T.Vector3();G.tmp=new T.Vector3();let relayout=false;new ResizeObserver(()=>{relayout=true}).observe(document.body);
let ft=0,fc=0;
/* calidad adaptativa: cada 90 cuadros mide el promedio contra lo esperado (lite va a 30 fps a propósito);
   si va lento baja un paso de resolución; si va fluido varias mediciones seguidas, sube uno.
   Si al subir vuelve a ir lento enseguida, espera el doble antes de intentarlo otra vez (no parpadea). */
const FT=lite?1/30:1/60,dsz=new T.Vector2();let dprI=0,dprGood=0,dprNeed=2,dprUpT=-1e9;
function setDPR(i){dprI=i;const p=DPR_STEPS[i];R.getSize(dsz);R.setPixelRatio(p);R.setSize(dsz.x,dsz.y,false);if(G.fx)G.fx.comp.setPixelRatio(p)}
function dprTune(av,now){
 if(av>FT*1.4){dprGood=0;if(dprI<DPR_STEPS.length-1){if(now-dprUpT<8000)dprNeed=Math.min(16,dprNeed*2);setDPR(dprI+1)}}
 else if(av<FT*1.1&&dprI>0){if(++dprGood>=dprNeed){dprGood=0;dprUpT=now;setDPR(dprI-1)}}
 else dprGood=0}
let lastY=scrollY,vel=0,raf=0,f=0,lastR=0,lt=performance.now(),spin=0,activeSec='';
function loop(){raf=requestAnimationFrame(loop);const now=performance.now();if(G.lenis)G.lenis.raf(now);if(lite&&now-lastR<32)return;lastR=now;
 const os=document.getElementById('os');if(os&&os.classList.contains('on'))return;
 const raw=Math.min(1,(now-lt)/1e3),dt=Math.min(.05,raw),kf=r=>1-Math.exp(-raw*r);lt=now;
 ft+=raw;if(++fc===90){const av=ft/fc;if(G.fx&&G.fx.on&&now-G.fx.t0>4000&&!document.hidden){G.fx.bad=av>.022?G.fx.bad+1:0;if(G.fx.bad>=2)G.fxOff()}if(!(G.fx&&G.fx.on)&&!document.hidden)dprTune(av,now);ft=fc=0}
 const y=G.lenis&&G.lenis.isScrolling==='smooth'?G.lenis.scroll:scrollY;   /* con Lenis, la posición exacta (sin redondeo) para que la cámara no tiemble */vel+=((y-lastY)/Math.max(dt,.001)/2000-vel)*.1;lastY=y;
 /* cámara: persigue la toma del capítulo con suavidad */
 target(y);const k=kf(still?40:3.6);G.cur.f.lerp(tgt.f,k);G.cur.az+=(tgt.az-G.cur.az)*k;G.cur.el+=(tgt.el-G.cur.el)*k;G.cur.d+=(tgt.d-G.cur.d)*k;G.cur.cen+=((tgt.cen||0)-G.cur.cen)*k;
 if(Math.abs(G.cur.cen-offC)>.004)applyOff(G.cur.cen);
 S.fog.near=Math.max(42,G.cur.d*.85);S.fog.far=Math.max(120,G.cur.d*2.3);
 /* final: solo la mesa completa; el resto de la interfaz se esconde */
 const fin=y>finY0-innerHeight*.4&&y<finY1-innerHeight*1.05;if(fin!==document.body.classList.contains('finale'))document.body.classList.toggle('finale',fin);
 const az=G.cur.az+sx*.07,el=Math.min(1.45,Math.max(.25,G.cur.el+sy2*.035));
 C.position.set(G.cur.f.x+Math.sin(az)*Math.cos(el)*G.cur.d,G.cur.f.y+Math.sin(el)*G.cur.d,G.cur.f.z+Math.cos(az)*Math.cos(el)*G.cur.d);C.lookAt(G.cur.f);
 const far=G.cur.d>30,hg=HEROES[G.worldName].g;world.children.forEach(cl=>{const near=far||Math.hypot(cl.position.x-G.cur.f.x,cl.position.z-G.cur.f.z)<25;cl.visible=HEROSET.has(cl)?cl===hg&&near:near});
 const t=now/1e3;
 /* lámpara: sigue al ratón o al dedo; si no, se pasea alrededor del objeto del capítulo */
 const idle=touch?now-lastTouch>2500:!hasMouse;
 if(focus){focus.getWorldPosition(fpos);fpos.y=0;G.lampT.lerp(fpos,kf(4))}
 else if(!idle){ndc.set(mx,my);ray.setFromCamera(ndc,C);if(ray.ray.intersectPlane(plane,hit))G.lampT.lerp(hit,kf(8))}
 else{G.tmp.set(G.cur.f.x+Math.sin(t*.45)*2.4,0,G.cur.f.z+Math.sin(t*.33+1)*1.8);G.lampT.lerp(G.tmp,kf(2.5))}
 lamp.position.set(G.lampT.x-1.6,9.5,G.lampT.z+2.6);lamp.target.position.copy(G.lampT);lamp.target.updateMatrixWorld();
 if(!still){spin+=dt*(.35+Math.min(3,Math.abs(vel))*1.5);
  const a=dust.geometry.attributes.position;for(let i=0;i<DN;i++){let yy=a.getY(i)+dt*.12;if(yy>7)yy=.2;a.setY(i,yy);a.setX(i,a.getX(i)+Math.sin(t*.6+i)*.002)}a.needsUpdate=true}
 dust.position.set(G.lampT.x-.5,0,G.lampT.z+.8);
 spinners.forEach(([g,k2])=>g.userData.spin.rotation.y=spin*k2);
 /* caída inicial del hero (empieza cuando se abre el telón) */
 if(dropOn&&G.dropT<0&&!H.classList.contains('bb'))G.dropT=now+250;
 /* los objetos cerca de la luz se levantan un poco (su sombra se separa) */
 tools.forEach(o=>{if(!o.parent.visible)return;o.getWorldPosition(wp);const u=o.userData,d=Math.hypot(wp.x-G.lampT.x,wp.z-G.lampT.z),tg=still?0:o===focus?.8:Math.pow(Math.max(0,1-d/3.4),2)*.6;
  u.lift+=(tg-u.lift)*kf(5);let ox=0,oy=0,oz=0,rx=0,rz=0;
  if(u.drop){const dr=u.drop,q=G.dropT<0?0:Math.min(1,Math.max(0,(now-G.dropT-dr.i*110)/950));if(q>=1)delete u.drop;else{const e=1-ease(q),b=1-bounce(q);ox=dr.ox*e;oz=dr.oz*e;oy=dr.oy*b;rx=dr.rx*e;rz=dr.rz*e}}
  o.position.set(u.bx+ox,u.lift+oy,u.bz+oz);if(u.blob){u.blob.position.x=o.position.x+u.bo[0];u.blob.position.z=o.position.z+u.bo[1];u.blob.material.opacity=.85*Math.max(.15,1-o.position.y*.7)}o.rotation.x=u.lift*.12*Math.sin(t*1.7+u.ph)+rx;o.rotation.z=u.lift*.12*Math.cos(t*1.3+u.ph)+rz});
 needles.forEach(c=>{if(!c.parent.visible)return;c.getWorldPosition(wp);const want=Math.atan2(-(G.lampT.x-wp.x),-(G.lampT.z-wp.z))-c.rotation.y,n=c.userData.needle;let d=want-n.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));n.rotation.y+=d*kf(5)});
 leds.forEach((l,i)=>l.material.emissiveIntensity=.4+.6*(.5+.5*Math.sin(t*4+i)));
 mascotFrame(now,t,kf,keys[curKey]);pvFrame(now,dt);
 /* mapa del final: aparece cuando la cámara se aleja para ver toda la mesa */
 if(keys!==G.mapKeys){G.mapKeys=keys;buildMap()}
 mapFrame(now,Math.max(0,Math.min(1,(G.cur.d-40)/40)));
 /* HUD */
 const dropped=!dropOn||(G.dropT>0&&now-G.dropT>HEROES[G.worldName].drop.length*110+700);if(dropped&&hud.classList.contains('pre'))hud.classList.remove('pre');
 const heroVis=keys.length>1?Math.max(0,1-y/Math.max(1,keys[1].k*.55)):1;hud.style.setProperty('--hv',heroVis.toFixed(3));
 if(heroVis>0){const pts=[];anchors.forEach(a=>{a.o.getWorldPosition(G.tmp).add(a.off);toScreen(G.tmp,sp);a.el.style.transform=`translate(${sp.x.toFixed(1)}px,${sp.y.toFixed(1)}px)`;pts.push(sp.x.toFixed(1)+','+sp.y.toFixed(1))});hudLine.setAttribute('points',pts.join(' '))}
 const ck=keys[curKey];if(ck){if(ck.s.obj&&curKey>0){ck.s.obj.getWorldPosition(G.tmp);G.tmp.y+=ck.s.fy+.9;toScreen(G.tmp,sp);tag.style.transform=`translate(${sp.x.toFixed(1)}px,${sp.y.toFixed(1)}px)`;
   if(tagT.textContent!==ck.lab)tagT.textContent=ck.lab;tag.style.opacity=ck.lab?(Math.max(0,hold*1.6-.6)).toFixed(3):0}else tag.style.opacity=0;
  const sid=ck.sec?(ck.sec.dataset.cap||ck.sec.id):'';if(sid!==activeSec){activeSec=sid;idx.querySelectorAll('a').forEach(a=>a.classList.toggle('on',a.dataset.sec===sid))}}
 hint.classList.toggle('off',y>40);
 if(++f%45===0&&relayout){relayout=false;layout()}
 if(bt>=0)bang(now);if(G.fx&&G.fx.on){G.fx.fin.uniforms.uTime.value=now/1e3;G.fx.comp.render()}else draw()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else if(!raf){lt=performance.now();loop()}});
export { loop };
