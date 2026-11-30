/* Polvo en el haz de la lámpara y el Big Bang */
import { G } from './estado.js';
import { C, H, S, T, TAU, lite, still } from './01-escena.js';
import { ease, grp, rnd } from './02-materiales.js';
import { desk } from './03-mesa.js';
import { world } from './04-objetos.js';
import { cap } from './06-guardian.js';
/* ---------- motas de polvo en el haz de la lámpara ---------- */
const DN=lite?90:220,dp=new Float32Array(DN*3);for(let i=0;i<DN;i++)dp.set([rnd(-2.6,2.6),rnd(.2,7),rnd(-2.6,2.6)],i*3);
const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));
const dust=new T.Points(dg,new T.PointsMaterial({color:0xffe2b0,size:.05,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending}));

/* ---------- Big Bang (comando de la terminal) ---------- */
const NB=lite?700:2200,bp=new Float32Array(NB*3),bv=[];
for(let i=0;i<NB;i++){const th=Math.random()*TAU,ph=Math.acos(2*Math.random()-1),sp2=.4+Math.random()*2.6;bv.push(Math.sin(ph)*Math.cos(th)*sp2,Math.sin(ph)*Math.sin(th)*sp2,Math.cos(ph)*sp2)}
const bg2=new T.BufferGeometry();bg2.setAttribute('position',new T.BufferAttribute(bp,3));
const bm=new T.PointsMaterial({color:0xe0c690,size:.09,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}),bpts=new T.Points(bg2,bm);bpts.frustumCulled=false;
const core=new T.Mesh(new T.SphereGeometry(.25,24,24),new T.MeshBasicMaterial({color:0xf1e4c4}));
const wave=new T.Mesh(new T.SphereGeometry(1,32,16),new T.MeshBasicMaterial({color:0xc4573a,wireframe:true,transparent:true,opacity:0}));
const bang0=grp(bpts,core,wave);bang0.position.set(0,2.5,0);bang0.visible=false;S.add(bang0);
let bt=-1,skip=false;const FLs=document.getElementById('flash'),capf=typeof cap==='function'?cap:()=>{};
window.bigBang=()=>{if(G.lenis)G.lenis.scrollTo(0,{immediate:true,force:true});else scrollTo({top:0,behavior:'instant'});skip=false;bt=performance.now();H.classList.add('bb');bang0.visible=core.visible=wave.visible=true;world.visible=desk.visible=dust.visible=false;core.scale.setScalar(.4);bm.opacity=0;capf('t = 0 · singularidad — clic para saltar')};
function bang(now){let e=(now-bt)/1000;if(skip)e=Math.max(e,5.4);const u=e-1.8;
 if(e<1.8){const k=e/1.8;core.scale.setScalar(.4+k*.6+Math.sin(e*40)*.06*k);C.position.x+=(Math.random()-.5)*.1*k;C.position.y+=(Math.random()-.5)*.1*k;if(FLs)FLs.style.opacity=k>.9?(k-.9)*10:0;return}
 core.visible=u<.5;core.scale.setScalar(1+u*12);if(FLs)FLs.style.opacity=Math.max(0,1-u*1.4);
 const g=ease(Math.min(u/5,1))*10;for(let i=0;i<NB*3;i++)bp[i]=bv[i]*g;bg2.attributes.position.needsUpdate=true;
 bm.opacity=u<3?.95:Math.max(0,.95*(1-(u-3)/2));wave.scale.setScalar(1+u*26);wave.material.opacity=Math.max(0,.7-u*.28);
 if(u>2.6){world.visible=desk.visible=dust.visible=true;world.scale.setScalar(Math.max(.001,ease(Math.min((u-2.6)/2,1))))}
 capf(u>3.4?'hola, soy gabriel solís':u>1.6?'t + 13.800.000.000 años':u>.2?'BIG BANG':'');if(u>3.6)H.classList.remove('bb');
 if(u>5){bt=-1;bang0.visible=false;world.scale.setScalar(1);if(FLs)FLs.style.opacity=0;capf('')}}
if(still||window.LITE)H.classList.remove('bb');
addEventListener('pointerdown',()=>{skip=true});addEventListener('keydown',()=>{skip=true});
export { DN, bang, bt, dust };
