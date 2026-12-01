/* Utilería propia de cada mundo en cada capítulo */
import { T, TAU, lite } from './01-escena.js';
import { F, M, cream, ext, grp, paper, rnd, steel, tex } from './02-materiales.js';
import { AB, CT, EX, FO, OR, PA, PB, PO, PR, SK, SV, XO, XS, adminTex, bountyTex, box, cactus, canTex, cardTex, cdDisc, certTex, clapTex, crtGrp, envTex, floppyTex, gacetaTex, horseshoe, keyTex, keyboard, lasso, leds, mug, pcbTex, pencil, put, rbox, receiptTex, sheet, sheriffStar, shopTex, spinners, stripeTex, termTex, ticketTex, topPlane } from './04-objetos.js';
/* ---------- cada mundo viste los capítulos: utilería propia y materiales recoloreados ---------- */
const CHAP=[PR,PO,PA,PB,SV,AB,SK,EX,FO,OR,XO,XS,CT];CHAP.forEach(c=>{c.userData.base=[...c.children]});
const PROPS={
 cine:[()=>{const s=new T.Group(),b=new T.Mesh(new T.CylinderGeometry(.45,.55,1.1,24),M(0x151515,.4,.5));b.rotation.x=1.2;b.position.y=.5;const l=new T.Mesh(new T.CircleGeometry(.42,24),M(0xffe3a0,.2,0,{emissive:0xffd27a,emissiveIntensity:1.4}));l.position.set(0,.98,.48);l.rotation.x=-.37;l.userData.ns=true;s.add(b,l,box(.9,.12,.9,M(0x151515,.4,.5),.06));return s},
  ()=>{const r=new T.Group(),sh=new T.Shape();sh.absarc(0,0,.85,0,TAU,false);for(let i=0;i<5;i++){const a=i/5*TAU,p=new T.Path();p.absarc(Math.cos(a)*.48,Math.sin(a)*.48,.2,0,TAU,true);sh.holes.push(p)}r.add(new T.Mesh(ext(sh,.05),M(0xd4a84a,.3,.85)));return r},
  ()=>sheet(2.1,.95,ticketTex,.05,.03)],
 pc:[()=>cdDisc(),()=>grp(box(1.9,.07,1.9,M(0x2a4f9a,.45)),topPlane(1.4,1.0,floppyTex,.075)),
  ()=>{const m=new T.Mesh(new T.SphereGeometry(.38,20,14),M(0xc9ced6,.4));m.scale.set(1,.45,1.5);m.position.y=.16;return grp(m)}],
 hacker:[()=>{const c=new T.Group(),b=new T.Mesh(new T.CylinderGeometry(.36,.36,1.3,24,1,true),M(0xffffff,.35,.4,{map:canTex}));b.position.y=.65;const tp=new T.Mesh(new T.CylinderGeometry(.34,.36,.05,24),M(0xb9c0c8,.25,.95));tp.position.y=1.32;c.add(b,tp);return c},
  ()=>{const u=grp(box(1.1,.16,.42,M(0x101412,.4)),box(.38,.12,.3,M(0xb9c0c8,.25,.95),.06));u.children[1].position.x=.72;const l=new T.Mesh(new T.SphereGeometry(.05,8,6),M(0x39ff88,.3,0,{emissive:0x39ff88,emissiveIntensity:1.4}));l.position.set(-.35,.17,0);u.add(l);return u},
  ()=>{const pts=[];for(let i=0;i<6;i++)pts.push(new T.Vector3(-2.2+i*.9,.06,Math.sin(i*1.3)*.9));const tb=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),48,.05,6,false),M(0x39ff88,.4,0,{emissive:0x39ff88,emissiveIntensity:.9}));tb.userData.ns=true;return grp(tb)}]};
PROPS.oeste=[()=>horseshoe(),()=>{const c=cactus(.9);c.scale.setScalar(.8);return c},()=>sheet(1.3,1.75,bountyTex,.05,.03),()=>lasso()];
const DECO={cine:[],pc:[],hacker:[],oeste:[]};
CHAP.forEach((cl,ci)=>Object.keys(DECO).forEach(w=>{const g=new T.Group();g.visible=false;cl.add(g);DECO[w].push(g);
 [[-2.9,2.4],[3.1,-2.3]].forEach(([x,z],k)=>{const o=PROPS[w][(ci+k)%PROPS[w].length]();o.traverse(m=>{if(m.isMesh){m.castShadow=!m.userData.ns;m.receiveShadow=true;m.userData.deco=1}});o.position.set(x,0,z);o.rotation.y=rnd(-.6,.6);g.add(o)})}));
/* ---------- cada mundo tiene sus propios objetos en cada capítulo ---------- */
const lbl=(t,bg,fg,font,w=256,h=128)=>tex(w,h,(g,W,Hh)=>{g.fillStyle=bg;g.fillRect(0,0,W,Hh);g.fillStyle=fg;g.font=font||`40px ${F.h}`;g.textAlign='center';g.textBaseline='middle';
 const ls=t.split('\n'),lh=parseInt(g.font.match(/(\d+)px/)[1])*1.2;ls.forEach((l,i)=>g.fillText(l,W/2,Hh/2+(i-(ls.length-1)/2)*lh))});
const glowM=(c,i=1.2)=>M(c,.3,0,{emissive:c,emissiveIntensity:i});
const scrM=tx=>M(0xffffff,.35,0,{map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.9});
const cyl=(rt,rb,h,mat,y=h/2,seg=24)=>{const m=new T.Mesh(new T.CylinderGeometry(rt,rb,h,seg),mat);m.position.y=y;return m};
const disc=(r,tx,y)=>{const m=new T.Mesh(new T.CircleGeometry(r,32),M(0xffffff,.5,0,{map:tx}));m.rotation.x=-Math.PI/2;m.position.y=y;return m};
function easel(w,h,tx,col,lift=.9){const g=new T.Group(),fr=box(w+.2,h+.2,.12,M(col,.45,.3),0);fr.position.y=h/2+lift;const sc=new T.Mesh(new T.PlaneGeometry(w,h),scrM(tx));sc.position.set(0,h/2+lift,.07);g.add(fr,sc);
 [-1,1].forEach(s=>{const l=cyl(.05,.05,lift+.1,M(col,.45,.3));l.position.x=s*w*.38;g.add(l)});return g}
function keypad(w,d,y,col){const im=new T.InstancedMesh(rbox(.15,.05,.11),M(col,.5),12),o3=new T.Object3D();for(let i=0;i<12;i++){o3.position.set(-w/2+.2+(i%3)*(w-.4)/2,y,-d/2+.2+(i/3|0)*(d-.4)/3);o3.updateMatrix();im.setMatrixAt(i,o3.matrix)}return im}
function fan(r){const f=new T.Group(),bl=new T.Group();for(let i=0;i<7;i++){const b=box(r*.9,.02,.16,M(0x1c1f1e,.4),0);b.position.x=r*.45;const p=new T.Group();p.rotation.y=i/7*TAU;b.rotation.x=.4;p.add(b);bl.add(p)}
 bl.position.y=.37;f.add(cyl(r,r,.04,M(0x101211,.5),.35,28),bl);f.userData.spin=bl;return f}
function seat(){const s=new T.Group(),red=M(0x8e1520,.7);s.add(box(1.2,.5,1.1,M(0x1a1a1a,.5),.25),box(1.1,.25,1.0,red,.62));const bk=box(1.1,1.3,.22,red,0);bk.position.set(0,1.25,-.5);bk.rotation.x=-.15;s.add(bk);
 [-.62,.62].forEach(x=>{const a=box(.14,.5,1.0,M(0x1a1a1a,.5),.85);a.position.x=x;s.add(a)});return s}
const cardFront=tex(512,292,(g,w,h)=>{g.fillStyle='#0b1210';g.fillRect(0,0,w,h);g.strokeStyle='#39ff88';g.lineWidth=3;g.strokeRect(14,14,w-28,h-28);g.fillStyle='#39ff88';g.font='700 26px Consolas,monospace';
 g.fillText('ACCESO · NIVEL 7',34,64);g.font='44px '+F.h;g.fillStyle='#c8ffe0';g.fillText('Gabriel Solís',34,150);g.font='22px Consolas,monospace';g.fillStyle='#7fd4a6';g.fillText('dev@trikis.nl',34,196);
 g.fillStyle='#c9973f';g.fillRect(w-120,h-110,74,58);g.strokeStyle='#5a4214';g.lineWidth=2;for(let i=0;i<4;i++){g.beginPath();g.moveTo(w-120,h-96+i*12);g.lineTo(w-46,h-96+i*12);g.stroke()}});
const VAR={kraft:{},cine:{},pc:{},hacker:{},oeste:{}};   /* VAR[mundo] = Map(cluster -> grupo) ; VMAIN[mundo] = Map(cluster -> objeto principal) */
/* Oeste: solo los capítulos con objeto propio; los demás usan los del taller (madera y latón encajan) */
const wood=M(0x6b4224,.82),woodL=M(0x8a5a32,.8);
const signTex=(a,b,c)=>paper(320,190,'#e6cd98',(x,w,h)=>{x.fillStyle='#3b2314';x.textAlign='center';x.font=`40px ${F.w}`;x.fillText(a,w/2,60);x.font=`21px ${F.m}`;x.fillText(b,w/2,100);x.font=`50px ${F.h}`;x.fillStyle='#8e2a1a';x.fillText(c,w/2,162)});
const OESTE_B={
 PR:g=>{const s=new T.Group();[-1.15,1.15].forEach(x=>{const p=box(.16,2.7,.16,wood,1.35);p.position.x=x;s.add(p)});s.add(box(2.7,1.65,.12,woodL,1.85));
  const f=new T.Mesh(new T.PlaneGeometry(2.45,1.42),M(0xffffff,.85,0,{map:signTex('EL RACK','PLAYERAS · S A XL','Q 85')}));f.position.set(0,1.85,.065);s.add(f);put(g,s,0,0,-.15);
  put(g,sheet(1.3,1.75,bountyTex,.05,.03),2.3,1.0,.3);return s},
 PO:g=>{const w=new T.Group(),gd=M(0xd9a441,.24,.92);w.add(cyl(1.0,1.0,.24,gd,.12,48));
  const face=new T.Mesh(new T.CircleGeometry(.88,48),M(0xffffff,.5,0,{map:tex(256,256,(x,W)=>{x.fillStyle='#f4ecd8';x.fillRect(0,0,W,W);x.fillStyle='#2a1c0f';x.textAlign='center';x.textBaseline='middle';x.font=`26px ${F.h}`;
   ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((n,i)=>{const a=i/12*TAU-Math.PI/2;x.fillText(n,W/2+Math.cos(a)*96,W/2+Math.sin(a)*96)});x.font=`18px ${F.m}`;x.fillText('OPTIMIZADOR',W/2,W*.68);
   x.strokeStyle='#2a1c0f';x.lineWidth=5;x.beginPath();x.moveTo(W/2,W/2);x.lineTo(W/2+40,W/2-50);x.stroke();x.lineWidth=3;x.beginPath();x.moveTo(W/2,W/2);x.lineTo(W/2-10,W/2-80);x.stroke()})}));
  face.rotation.x=-Math.PI/2;face.position.y=.245;w.add(face);const gl=new T.Mesh(new T.SphereGeometry(.9,32,10,0,TAU,0,.35),M(0xffffff,.05,0,{transparent:true,opacity:.18}));gl.position.y=-.32;gl.userData.ns=true;w.add(gl);
  const cr=cyl(.12,.12,.24,gd,0,16);cr.rotation.x=Math.PI/2;cr.position.set(0,.12,-1.1);w.add(cr);const rg=new T.Mesh(new T.TorusGeometry(.2,.035,8,20),gd);rg.position.set(0,.12,-1.34);w.add(rg);
  const ch=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0,.05,-1.5),new T.Vector3(-.8,.04,-2.0),new T.Vector3(-1.6,.04,-1.4),new T.Vector3(-2.0,.04,-.4)]),60,.03,6),gd);g.add(ch);put(g,w,0,0,.3);return w},
 SV:g=>{const p=new T.Group();p.add(box(.2,3.4,.2,wood,1.7));[['WEB',.35,2.9],['WHATSAPP',-.4,2.2],['PANEL',.25,1.5]].forEach(([t,r,y])=>{const a=new T.Group(),bd=box(2.0,.42,.1,woodL,0);a.add(bd);
   const tip=new T.Mesh(new T.CylinderGeometry(.3,.3,.1,3),woodL);tip.rotation.x=Math.PI/2;tip.rotation.y=Math.PI/2;tip.position.x=1.1;a.add(tip);const tx=new T.Mesh(new T.PlaneGeometry(1.8,.36),M(0xffffff,.8,0,{map:lbl(t,'#8a5a32','#f4e4c1',`44px ${F.w}`,384,80)}));tx.position.z=.055;a.add(tx);a.position.set(.5,y,0);a.rotation.y=r;p.add(a)});
  put(g,p,0,0,0);return p},
 AB:g=>{const en=M(0x2f5f8a,.35,.1),sp=new T.Group();const pts=[[0,0],[.58,0],[.62,.08],[.62,1.15],[.56,1.15],[.56,.1],[0,.1]].map(([x,y])=>new T.Vector2(x,y));sp.add(new T.Mesh(new T.LatheGeometry(pts,32),M(0x2f5f8a,.35,.1,{side:T.DoubleSide})));
  const rim=new T.Mesh(new T.TorusGeometry(.59,.03,8,32),M(0xe9e4da,.3));rim.rotation.x=Math.PI/2;rim.position.y=1.15;const hd=new T.Mesh(new T.TorusGeometry(.3,.06,10,20,Math.PI),en);hd.position.set(.62,.6,0);hd.rotation.z=-Math.PI/2;sp.add(rim,hd);
  const cof=new T.Mesh(new T.CircleGeometry(.55,28),M(0x3a1f0e,.2));cof.rotation.x=-Math.PI/2;cof.position.y=1.0;sp.add(cof);put(g,sp,0,0);
  const pot=new T.Group(),pp=[[0,0],[.7,0],[.8,.5],[.6,1.3],[.3,1.5],[0,1.55]].map(([x,y])=>new T.Vector2(x,y));pot.add(new T.Mesh(new T.LatheGeometry(pp,32),en));const spt=cyl(.06,.12,.7,en,0);spt.position.set(.75,.9,0);spt.rotation.z=-.9;pot.add(spt);put(g,pot,2.0,.4,-.3);return sp},
 SK:g=>{let m;['JS','RS','PY','JV','</>','CSS'].forEach((t,i)=>{const lg=new T.Group();lg.add(cyl(.58,.62,.32,M(0x8a5a32,.85),.16,28));const bark=new T.Mesh(new T.CylinderGeometry(.63,.66,.3,28,1,true),M(0x4a2c16,.95));bark.position.y=.15;lg.add(bark);
   const top=new T.Mesh(new T.CircleGeometry(.56,28),M(0xffffff,.8,0,{map:tex(128,128,(x,W)=>{x.fillStyle='#d6ae78';x.fillRect(0,0,W,W);x.strokeStyle='rgba(120,70,30,.35)';for(let r=8;r<64;r+=7){x.beginPath();x.arc(W/2,W/2,r,0,TAU);x.stroke()}x.fillStyle='#2a1406';x.font=`${t.length>2?34:48}px ${F.w}`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,W/2,W/2+2)})}));
   top.rotation.x=-Math.PI/2;top.position.y=.325;lg.add(top);const o=put(g,lg,-1.4+(i%3)*1.4,-.7+(i/3|0)*1.4,rnd(-.4,.4));m=m||o});return m},
 XO:g=>{const s=sheriffStar(1.0);put(g,s,-.9,0,.2);const c=put(g,sheet(2.6,1.5,cardTex,.02,.03),1.4,.6,-.2);return s},
 XS:g=>{const l=new T.Group(),blk=M(0x2a2420,.5,.6);l.add(cyl(.5,.55,.14,blk,.07,24));const gl=new T.Mesh(new T.CylinderGeometry(.38,.38,1.0,24,1,true),M(0xffd9a0,.1,0,{transparent:true,opacity:.28,side:T.DoubleSide}));gl.position.y=.64;gl.userData.ns=true;
  const fl=new T.Mesh(new T.SphereGeometry(.13,16,12),M(0xffb050,.3,0,{emissive:0xff9a2a,emissiveIntensity:2.2}));fl.scale.y=1.7;fl.position.y=.6;fl.userData.ns=true;leds.push(fl);
  [-1,1].forEach(s=>{const b=box(.05,1.0,.05,blk,.64);b.position.x=s*.4;l.add(b)});const cap=new T.Mesh(new T.ConeGeometry(.5,.35,24),blk);cap.position.y=1.32;const hd=new T.Mesh(new T.TorusGeometry(.32,.03,8,24,Math.PI),blk);hd.position.y=1.5;l.add(gl,fl,cap,hd);put(g,l,0,0);return l},
 CT:g=>{const k=new T.Group();k.add(box(2.2,.2,1.2,woodL,.1));const lv=box(1.5,.08,.16,M(0xd9a441,.26,.92),.42);lv.rotation.z=.08;k.add(lv);const kn=cyl(.16,.18,.14,M(0x111,.4),.52);kn.position.x=.72;k.add(kn);
  [-.6,.0].forEach(x=>{const p=cyl(.07,.07,.3,M(0xd9a441,.26,.92),.32);p.position.x=x;k.add(p)});const wr=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-1.1,.1,0),new T.Vector3(-1.8,.05,.6),new T.Vector3(-2.6,.05,.2)]),30,.03,6),M(0x2a1a10,.6));g.add(wr);
  put(g,k,0,0,.2);put(g,sheet(3.0,2.0,envTex,.03),2.2,1.4,-.12);return k}};
const BUILD={
 kraft:{
  PR:g=>{const r=new T.Group(),en=M(0x2f4a3a,.45,.35),br=M(0xc9973f,.3,.9);r.add(box(2.4,.9,1.9,en,.45));const bed=box(2.3,.18,1.1,en,0);bed.position.set(0,1.0,.45);bed.rotation.x=.42;r.add(bed);
   const im=new T.InstancedMesh(new T.CylinderGeometry(.09,.09,.08,14),M(0xf2ead6,.4),24),o3=new T.Object3D();for(let i=0;i<24;i++){o3.position.set(-.9+(i%6)*.36,1.13+(i/6|0)*-.09,.2+(i/6|0)*.22);o3.rotation.x=.42;o3.updateMatrix();im.setMatrixAt(i,o3.matrix)}r.add(im);
   const top=box(1.2,.6,.5,en,0);top.position.set(.3,1.35,-.55);r.add(top);const d=new T.Mesh(new T.PlaneGeometry(1.0,.36),M(0xffffff,.5,0,{map:lbl('Q  85','#14110c','#f2c96a','bold 64px Courier New',256,96)}));d.position.set(.3,1.4,-.29);r.add(d);
   const trim=box(2.44,.06,1.94,br,.9);r.add(trim);const crank=cyl(.05,.05,.6,br,0);crank.rotation.z=Math.PI/2;crank.position.set(1.45,.6,0);r.add(crank);put(g,r,0,0,-.2);
   put(g,sheet(1.0,1.5,paper(160,240,'#f1e4c4',(x,w,h)=>{x.fillStyle='#2a1c0f';x.font=`30px ${F.m}`;x.textAlign='center';x.fillText('EL RACK',w/2,70);x.font=`54px ${F.h}`;x.fillText('Q85',w/2,150);x.beginPath();x.arc(w/2,24,8,0,TAU);x.stroke()}),.03,.03),2.2,1.2,.3);return r},
  PO:g=>{const m=new T.Group();m.add(box(1.7,.5,2.3,M(0x161412,.6),.25));const face=new T.Mesh(new T.PlaneGeometry(1.4,1.1),M(0xffffff,.6,0,{map:tex(280,220,(x,w,h)=>{x.fillStyle='#efe4c8';x.fillRect(0,0,w,h);x.strokeStyle='#2a1c0f';x.lineWidth=3;x.beginPath();x.arc(w/2,h*.95,h*.75,Math.PI*1.18,Math.PI*1.82);x.stroke();
     for(let i=0;i<=10;i++){const a=Math.PI*1.18+i/10*Math.PI*.64;x.beginPath();x.moveTo(w/2+Math.cos(a)*h*.75,h*.95+Math.sin(a)*h*.75);x.lineTo(w/2+Math.cos(a)*h*.64,h*.95+Math.sin(a)*h*.64);x.stroke()}
     x.strokeStyle='#b3261e';x.lineWidth=4;x.beginPath();x.moveTo(w/2,h*.95);x.lineTo(w/2+Math.cos(Math.PI*1.66)*h*.8,h*.95+Math.sin(Math.PI*1.66)*h*.8);x.stroke();x.fillStyle='#2a1c0f';x.font=`22px ${F.m}`;x.textAlign='center';x.fillText('OPTIMIZADOR',w/2,h*.62)})}));
   face.rotation.x=-Math.PI/2;face.position.set(0,.505,-.4);m.add(face);const kn=cyl(.28,.3,.18,M(0x2a2622,.5),.59);kn.position.z=.6;m.add(kn);put(g,m,0,0,.3);
   [[0xb3261e,-1.6],[0x111111,-1.9]].forEach(([c,x])=>{const p=new T.Group(),h=cyl(.07,.07,1.0,M(c,.5),0);h.rotation.z=Math.PI/2;h.position.set(0,.07,0);const tip=cyl(.015,.015,.4,steel,0);tip.rotation.z=Math.PI/2;tip.position.set(.7,.07,0);p.add(h,tip);p.position.set(x,0,1.6);p.rotation.y=.4;g.add(p)});return m},
  PA:g=>{const b=new T.Group(),wd=M(0x7a4b26,.6);b.add(box(2.2,.12,3.0,wd,.06));[[-1.06,0,.08,3.0],[1.06,0,.08,3.0]].forEach(([x,z,w,d])=>{const s=box(w,1.0,d,wd,.5);s.position.x=x;b.add(s)});[1.46,-1.46].forEach(z=>{const s=box(2.2,1.0,.08,wd,.5);s.position.z=z;b.add(s)});
   for(let i=0;i<9;i++){const c=new T.Mesh(new T.PlaneGeometry(2.0,1.25),M(0xffffff,.8,0,{map:i===8?lbl('PANEL\nADMIN','#f6efdd','#2a1c0f',`34px ${F.m}`,256,160):cream.map||null,color:0xf6efdd,side:T.DoubleSide}));c.position.set(0,.7,-1.2+i*.3);c.rotation.x=-.18;b.add(c)}
   const tab=box(.5,.18,.04,M(0xc9973f,.3,.9),1.05);tab.position.z=1.5;b.add(tab);put(g,b,0,0,.25);return b},
  SK:g=>{let m;['JS','RS','PY','JV','</>','CSS'].forEach((t,i)=>{const k=new T.Group();k.add(cyl(.06,.06,.55,steel,.28));const top=cyl(.42,.42,.08,M(0x141210,.4),.6);k.add(top);
   const face=new T.Mesh(new T.CircleGeometry(.36,28),M(0xffffff,.5,0,{map:lbl(t,'#141210','#f2ead6',`${t.length>2?38:52}px ${F.m}`,128,128)}));face.rotation.x=-Math.PI/2;face.position.y=.645;const ring=new T.Mesh(new T.TorusGeometry(.42,.035,8,32),M(0xd5d9de,.2,.95));ring.rotation.x=Math.PI/2;ring.position.y=.63;k.add(face,ring);if(!lite){const lev=new T.Mesh(new T.BoxGeometry(.07,.05,1.1),steel);lev.position.set(0,.12,.6);lev.rotation.x=-.12;const sk=new T.Mesh(new T.CylinderGeometry(.4,.4,.05,32,1,true),M(0x2a2622,.45,.6,{side:T.DoubleSide}));sk.position.y=.575;k.add(lev,sk)}
   const o=put(g,k,-1.4+(i%3)*1.35,-.7+(i/3|0)*1.4+(i%2)*.2,rnd(-.3,.3));m=m||o});return m},
  AB:g=>{const mg=mug(0xf3efe6);const rim=new T.Mesh(new T.TorusGeometry(.78,.035,8,40),M(0x1f4f8a,.4));rim.rotation.x=Math.PI/2;rim.position.y=1.5;mg.add(rim);[0,1].forEach(i=>{const ch=new T.Mesh(new T.CircleGeometry(.06,10),M(0x1d1a17,.6));ch.position.set(.55+i*.1,.5+i*.4,.58);ch.rotation.y=.8;mg.add(ch)});put(g,mg,0,0);put(g,pencil(0x3f6f8f,3.4),-2.3,.8,-.5);put(g,sheet(2.2,2.9,gacetaTex,.08,.03),1.9,-.5,-.3);return mg},
  XS:g=>{const r=new T.Group(),wd=M(0x4a2c14,.55);r.scale.setScalar(.72);r.add(box(3.0,1.8,1.4,wd,.9));const gr=new T.Mesh(new T.PlaneGeometry(1.5,1.2),M(0xffffff,.9,0,{map:tex(128,128,(x,w)=>{x.fillStyle='#c9b48a';x.fillRect(0,0,w,w);x.strokeStyle='rgba(60,40,20,.35)';for(let i=0;i<w;i+=4){x.beginPath();x.moveTo(i,0);x.lineTo(i,w);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke()}})}));gr.position.set(-.55,.95,.71);
   const dial=new T.Mesh(new T.PlaneGeometry(1.0,.5),M(0xffffff,.4,0,{map:lbl('88 · 96 · 104','#3a2208','#ffcf7a','bold 30px Courier New',256,96),emissive:0xffa040,emissiveIntensity:.6}));dial.position.set(.85,1.25,.71);
   r.add(gr,dial);[.55,1.15].forEach(x=>{const k=cyl(.16,.16,.14,M(0xe9dcc0,.4),0);k.rotation.x=Math.PI/2;k.position.set(x,.55,.75);r.add(k)});
   [-.9,0,.9].forEach(x=>{const tb=new T.Group(),gl=new T.Mesh(new T.CylinderGeometry(.18,.18,.62,16,1,true),M(0xffcf8a,.1,0,{transparent:true,opacity:.3,side:T.DoubleSide,envMapIntensity:.2}));gl.position.y=.31;gl.userData.ns=true;
    const fil=new T.Mesh(new T.CylinderGeometry(.06,.06,.36,8),M(0xff8a2a,.4,0,{emissive:0xff7a1a,emissiveIntensity:1.4}));fil.position.y=.3;fil.userData.ns=true;tb.add(gl,fil,cyl(.2,.2,.08,M(0x222,.5),.04));tb.position.set(x,1.8,-.25);r.add(tb);leds.push(fil)});put(g,r,0,0,-.15);return r},
  CT:g=>{const ph=new T.Group(),bk=M(0x8e1520,.35);ph.add(box(1.6,.5,1.7,bk,.25));const tp=box(1.3,.35,1.2,bk,.6);tp.rotation.x=-.25;tp.position.z=.1;ph.add(tp);
   const ds=new T.Shape();ds.absarc(0,0,.5,0,TAU,false);for(let i=0;i<10;i++){const a=Math.PI*.35+i/10*Math.PI*1.45,p=new T.Path();p.absarc(Math.cos(a)*.36,Math.sin(a)*.36,.07,0,TAU,true);ds.holes.push(p)}
   const dial=new T.Mesh(ext(ds,.04),M(0xf2ead6,.4));dial.position.set(0,.78,.42);dial.rotation.x=-.25;ph.add(dial);
   const hs=new T.Group(),bar=cyl(.12,.12,1.9,bk,0);bar.rotation.z=Math.PI/2;hs.add(bar);[-1,1].forEach(s=>{const e=new T.Mesh(new T.SphereGeometry(.26,18,12),bk);e.scale.set(1,.7,1);e.position.x=s*.95;hs.add(e)});hs.position.set(0,1.05,-.35);ph.add(hs);
   const pts=[];for(let i=0;i<=60;i++){const u=i/60;pts.push(new T.Vector3(1.0+u*1.6+Math.cos(u*40)*.12,.12+Math.sin(u*40)*.12,.2+u*1.2))}const cord=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),180,.035,6),M(0x1d1a17,.5));g.add(cord);
   put(g,ph,0,0,.2);put(g,sheet(3.6,2.4,envTex,.03),-2.6,1.4,-.12);return ph}},
 cine:{
  PR:g=>{const e=easel(1.7,2.5,shopTex,0xd4a84a);put(g,e,0,0,-.1);return e},
  PO:g=>{const c=grp(cyl(1.1,1.1,.34,M(0x9aa0a6,.3,.85)),disc(.95,lbl('OPTIMIZADOR\nv0.3 · Rust','#2b2b2b','#e6b450',`26px ${F.m}`,256,256),.345));put(g,c,0,0,.3);put(g,grp(cyl(1.1,1.1,.3,M(0x9aa0a6,.3,.85))),1.6,1.4);return c},
  PA:g=>{const scr=easel(3.4,2.0,adminTex,0x151515,.7);put(g,scr,0,-.8);
   const pj=new T.Group();pj.add(box(1.1,.7,1.5,M(0x2a2a2a,.45,.4),.5));const lens=cyl(.22,.26,.4,M(0x111,.2,.6),0);lens.rotation.x=Math.PI/2;lens.position.set(0,.55,-.9);pj.add(lens);
   [-.32,.32].forEach(z=>{const r=cyl(.42,.42,.06,M(0x9aa0a6,.3,.85),0);r.rotation.z=Math.PI/2;r.position.set(0,1.3,z);pj.add(r)});put(g,pj,.3,2.9,Math.PI);
   const beam=new T.Mesh(new T.ConeGeometry(1.7,3.2,32,1,true),new T.MeshBasicMaterial({color:0xffe6b0,transparent:true,opacity:.1,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));
   beam.rotation.x=Math.PI/2;beam.position.set(.15,1.45,.9);beam.userData.ns=true;g.add(beam);return scr},
  PB:g=>{const ch=new T.Group(),wood=M(0x6b4423,.6);[[-.5,-.4],[.5,-.4],[-.5,.4],[.5,.4]].forEach(([x,z])=>{const l=box(.08,1.2,.08,wood,.6);l.position.set(x,0,z);l.rotation.z=x*.25;ch.add(l)});
   ch.add(box(1.1,.06,.9,M(0x1a1a1a,.8),1.05));const bk=new T.Mesh(new T.PlaneGeometry(1.1,.5),M(0xffffff,.8,0,{map:lbl('GABRIEL','#1a1a1a','#f2f2f2',`40px ${F.h}`,256,112),side:T.DoubleSide}));bk.position.set(0,1.85,-.42);ch.add(bk);
   [-.52,.52].forEach(x=>{const p=box(.07,1.0,.07,wood,1.6);p.position.set(x,0,-.42);ch.add(p)});put(g,ch,0,0,.5);return ch},
  SV:g=>{let m;[['WEB','landing'],['WHATSAPP','pedidos'],['PANEL','admin']].forEach(([a,b],i)=>{const tx=paper(400,180,'#f1d9a8',(x,w,h)=>{x.fillStyle='#b3261e';x.fillRect(0,0,64,h);x.fillStyle='#2a1c0f';x.font=`38px ${F.w}`;x.fillText(a,90,86);x.font=`20px ${F.m}`;x.fillText('ADMISIÓN · '+b,92,128)});
   const o=put(g,sheet(2.1,.95,tx,.04,.03),-1.6+i*1.6,(i%2)*1.0-.5,rnd(-.3,.3));m=m||o});return m},
  AB:g=>{const cup=new T.Group(),pts=[[0,0],[.5,0],[.62,1.6],[0,1.6]].map(([x,y])=>new T.Vector2(x,y));cup.add(new T.Mesh(new T.LatheGeometry(pts,28),M(0xc8211f,.5,0,{side:T.DoubleSide})));
   cup.add(cyl(.64,.64,.08,M(0xf4efe6,.4),1.62));const st=cyl(.04,.04,1.0,M(0xf4efe6,.4),2.0);st.rotation.z=.2;cup.add(st);put(g,cup,0,0);
   const bx=grp(box(.9,1.2,.5,M(0xffffff,.6,0,{map:lbl('DULCES','#e6b450','#5a0f16',`34px ${F.w}`)})));put(g,bx,1.6,.6,-.4);return cup},
  SK:g=>{let m;['JS','RS','PY','JV','</>','CSS'].forEach((t,i)=>{const c=grp(cyl(.55,.55,.2,M(0x9aa0a6,.3,.85)),disc(.5,keyTex(t),.205));const o=put(g,c,-1.4+(i%3)*1.4,-.7+(i/3|0)*1.4);m=m||o});return m},
  EX:g=>{const mg=new T.Group(),cone=new T.Mesh(new T.CylinderGeometry(.75,.18,1.7,28,1,true),M(0xd8d2c4,.45,0,{side:T.DoubleSide}));cone.rotation.z=Math.PI/2;cone.position.y=.6;
   const h=box(.2,.6,.2,M(0x1a1a1a,.5),.3);h.position.x=.3;mg.add(cone,h);put(g,mg,0,0,.5);return mg},
  FO:g=>{const tr=new T.Group(),gold=M(0xd4a84a,.25,.9);tr.add(box(1.0,.35,1.0,M(0x1a1a1a,.4),.17),cyl(.22,.3,.5,gold,.6),cyl(.16,.22,1.2,gold,1.45),new T.Mesh(new T.SphereGeometry(.24,20,14),gold));tr.children[3].position.y=2.25;
   put(g,tr,-.6,0);put(g,sheet(3.4,2.4,certTex,.06),2.4,.9,.2);return tr},
  OR:g=>{const cl=new T.Group();cl.add(box(3.0,.2,2.0,M(0x161616,.6),.1),topPlane(2.8,1.8,clapTex,.205));const arm=new T.Group();arm.position.set(0,.22,-1.0);arm.rotation.x=.5;const tp=box(3.0,.12,.45,M(0xffffff,.5,0,{map:stripeTex}),.06);tp.position.z=.22;arm.add(tp);cl.add(arm);put(g,cl,0,0,-.15);return cl},
  XO:g=>{const gold=M(0xd4a84a,.25,.9),post=()=>grp(cyl(.4,.4,.08,gold,.04),cyl(.07,.07,1.8,gold,.95),new T.Mesh(new T.SphereGeometry(.14,16,12),gold));
   const p1=post(),p2=post();p1.children[2].position.y=1.9;p2.children[2].position.y=1.9;put(g,p1,-1.8,0);put(g,p2,1.8,0);
   const rope=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-1.8,1.75,0),new T.Vector3(0,1.05,.1),new T.Vector3(1.8,1.75,0)]),32,.07,8),M(0x9e1b1b,.7));g.add(rope);
   const c=put(g,sheet(2.6,1.5,cardTex,.02,.03),0,1.6,.1);return c},
  XS:g=>{const lb=grp(box(3.0,1.1,.4,M(0x1a0505,.5),.8));const f=new T.Mesh(new T.PlaneGeometry(2.8,.9),M(0xffffff,.3,0,{map:lbl('● EN VIVO','#1a0505','#ff4d3a',`64px ${F.h}`,512,160),emissive:0xffffff,emissiveMap:lbl('● EN VIVO','#1a0505','#ff4d3a',`64px ${F.h}`,512,160),emissiveIntensity:1}));
   f.position.set(0,.8,.21);lb.add(f);[-1.2,1.2].forEach(x=>{const l=box(.1,.3,.1,M(0x222,.5),.15);l.position.x=x;lb.add(l)});put(g,lb,0,0);return lb},
  CT:g=>{const a=seat(),b=seat();put(g,a,-.7,0,.1);put(g,b,.7,0,.1);return a}},
 pc:{
  PR:g=>{const ph=new T.Group();ph.add(box(1.1,.32,2.4,M(0xb9bec4,.35,.5),.16));const sc=new T.Mesh(new T.PlaneGeometry(.8,.6),M(0xffffff,.6,0,{map:lbl('Olorosos\nDecant 10ml\nQ 34.99','#a7b89a','#1d2a18','bold 22px monospace',160,120)}));
   sc.rotation.x=-Math.PI/2;sc.position.set(0,.33,-.55);ph.add(sc,keypad(.8,1.1,.34,0xe8e9ec));ph.children[2].position.z=.35;const ant=cyl(.07,.07,.45,M(0x555b62,.4),0);ant.position.set(.35,.4,-1.25);ph.add(ant);put(g,ph,0,0,-.25);return ph},
  PO:g=>{const tw=new T.Group();tw.add(box(1.3,2.6,2.6,M(0xc9ced6,.4,.3),1.3));const fp=new T.Mesh(new T.PlaneGeometry(1.15,2.4),M(0xffffff,.5,0,{map:tex(128,256,(x,w,h)=>{x.fillStyle='#b7bcc4';x.fillRect(0,0,w,h);x.fillStyle='#8a9099';[24,54].forEach(y=>x.fillRect(10,y,w-20,22));x.fillStyle='#2b2f36';x.fillRect(16,64,w-32,4);x.fillStyle='#39d65a';x.beginPath();x.arc(w/2,h-40,7,0,TAU);x.fill();x.fillStyle='#555';x.font='12px Tahoma';x.textAlign='center';x.fillText('OPTIMIZADOR',w/2,h-12)})}));
   fp.position.set(0,1.3,1.31);tw.add(fp);put(g,tw,0,0,-.35);return tw},
  PA:g=>{const m=crtGrp(adminTex,0xc9ced6);put(g,m,0,0,.2);return m},
  PB:g=>{const w=new T.Group();w.add(cyl(.5,.6,.12,M(0xc9ced6,.4),.06),cyl(.06,.06,.6,M(0xc9ced6,.4),.4));const b=new T.Mesh(new T.SphereGeometry(.5,24,16),M(0xe8e9ec,.35));b.position.y=1.05;
   const l=new T.Mesh(new T.CircleGeometry(.22,20),M(0x111,.1));l.position.set(0,1.05,.49);const led=new T.Mesh(new T.SphereGeometry(.05,8,6),glowM(0x39d65a));led.position.set(.28,1.3,.4);w.add(b,l,led);leds.push(led);put(g,w,0,0,.3);return w},
  SV:g=>{let m;['WEB','WHATSAPP','PANEL'].forEach((t,i)=>{const c=grp(box(1.7,.12,1.5,M(0xdfe6ee,.15,0,{transparent:true,opacity:.55}),.06),topPlane(1.5,.4,lbl(t,'#e8eef8','#0a58ca',`34px Tahoma`,256,72),.125),cdDisc());c.children[1].position.z=-.5;c.children[2].position.y=.05;const o=put(g,c,-1.9+i*1.9,(i%2)*.8-.4,rnd(-.2,.2));m=m||o});return m},
  AB:g=>{const mg=put(g,mug(0xf2f2f2),-.6,0);put(g,sheet(2.0,1.6,tex(64,64,(x,w)=>{x.fillStyle='#2b4f8a';x.fillRect(0,0,w,w)}),0,.012),1.6,.4,0,false);const ms=new T.Mesh(new T.SphereGeometry(.38,20,14),M(0xc9ced6,.4));ms.scale.set(1,.45,1.5);ms.position.y=.16;put(g,grp(ms),1.6,.4,.3);return mg},
  SK:g=>{const k=keyboard(4.2,1.5,0xbfc4cc,0xeceef2,false);put(g,k,0,0,-.08);return k},
  EX:g=>{const p=new T.Group();p.add(box(.8,.14,1.4,M(0xf4f4f4,.3),.07));const s=new T.Mesh(new T.PlaneGeometry(.6,.45),scrM(lbl('♪ 01:26','#10243f','#8fd0ff','bold 30px Tahoma',160,120)));s.rotation.x=-Math.PI/2;s.position.set(0,.145,-.35);
   const wh=new T.Mesh(new T.RingGeometry(.12,.3,28),M(0xd8dade,.4));wh.rotation.x=-Math.PI/2;wh.position.set(0,.145,.3);p.add(s,wh);put(g,p,0,0,.4);
   const cab=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0,.08,.7),new T.Vector3(.8,.05,1.6),new T.Vector3(1.6,.05,1.1),new T.Vector3(2.1,.12,.4)]),40,.025,6),M(0xf4f4f4,.4));g.add(cab);
   [[2.1,.4],[2.4,.9]].forEach(([x,z])=>{const e=new T.Mesh(new T.SphereGeometry(.16,14,10),M(0xf4f4f4,.3));e.position.set(x,.16,z);g.add(e)});return p},
  FO:g=>{const stk=new T.Group();[0x1e2a44,0x7a2a22,0x2e6b2a].forEach((c,i)=>{const f=grp(box(1.9,.07,1.9,M(c,.45)),topPlane(1.4,1.0,floppyTex,.075));f.position.y=i*.085;f.rotation.y=i*.22-.2;stk.add(f)});put(g,stk,0,0,.1);put(g,sheet(3.0,2.2,certTex,.04),2.4,.8,.15);return stk},
  OR:g=>{const pr=new T.Group();pr.add(box(2.6,.9,1.6,M(0xc9ced6,.4,.2),.45));const tr=box(2.0,.05,1.2,M(0xb0b5bd,.4),0);tr.position.set(0,1.2,-.9);tr.rotation.x=-1.0;pr.add(tr);put(g,pr,0,-.3);
   const sh=put(g,sheet(1.35,2.5,receiptTex,.05),0,1.6);return pr},
  XO:g=>{const pda=new T.Group();pda.add(box(1.1,.16,1.6,M(0x4a5058,.4,.3),.08));const sc=new T.Mesh(new T.PlaneGeometry(.9,1.1),scrM(cardTex));sc.rotation.x=-Math.PI/2;sc.position.set(0,.165,-.12);pda.add(sc);
   const sty=cyl(.03,.03,1.3,M(0xd5d9de,.3,.8),0);sty.rotation.z=Math.PI/2;sty.position.set(0,.1,.95);pda.add(sty);put(g,pda,0,0,.25);put(g,sheet(3.0,1.72,cardTex,.02,.03),2.4,1.2,-.4);return pda},
  XS:g=>{const md=new T.Group();md.add(box(1.9,.35,1.2,M(0x9aa0a8,.4,.2),.17));for(let i=0;i<6;i++){const l=new T.Mesh(new T.SphereGeometry(.05,8,6),glowM(i%3?0x39d65a:0xff8a3a));l.position.set(-.6+i*.24,.36,.45);md.add(l);leds.push(l)}put(g,md,0,0,-.15);return md},
  CT:g=>{const ph=new T.Group();ph.add(box(1.4,.4,1.2,M(0xe8e9ec,.4),.2));const hs=box(.5,.32,1.9,M(0xe8e9ec,.4),0);hs.position.set(0,.6,0);hs.rotation.x=.05;const ant=cyl(.05,.05,.5,M(0x555,.4),0);ant.position.set(.15,1.0,-.85);
   ph.add(hs,ant,keypad(.4,.8,.77,0x9aa0a8));ph.children[3].position.z=.3;put(g,ph,0,0,.3);return ph}},
 hacker:{
  PR:g=>{const ph=grp(box(1.6,.14,3.1,M(0x0c0f0e,.3,.5)),topPlane(1.42,2.85,termTex,.145,true));const ed=box(1.64,.04,3.14,glowM(0x39ff88,.5),.02);ed.userData.ns=true;ph.add(ed);put(g,ph,0,0,-.25);return ph},
  PO:g=>{const gpu=new T.Group();gpu.add(box(3.2,.35,1.3,M(0x141716,.35,.5),.18));[-.75,.75].forEach(x=>{const f=fan(.5);f.position.x=x;gpu.add(f);spinners.push([f,2.4])});
   const st=box(3.2,.04,.06,glowM(0x39ff88),.36);st.position.z=.64;st.userData.ns=true;gpu.add(st);put(g,gpu,0,0,.3);return gpu},
  PA:g=>{const mon=new T.Group();mon.add(cyl(.6,.7,.08,M(0x111,.4),.04),box(.16,1.0,.16,M(0x111,.4),.55));const sc=box(4.0,1.7,.12,M(0x0b0d0c,.4),1.85);mon.add(sc);
   const s=new T.Mesh(new T.PlaneGeometry(3.8,1.55),scrM(termTex));s.position.set(0,1.85,.07);mon.add(s);put(g,mon,0,0,.15);return mon},
  PB:g=>{const b=grp(box(2.2,.08,1.5,M(0x0f3a26,.5)),topPlane(2.2,1.5,pcbTex,.085));[[-.4,.1,.6,.4],[.6,-.3,.5,.5]].forEach(([x,z,w,d])=>{const c=box(w,.14,d,M(0x111,.4),.15);c.position.set(x,0,z);b.add(c)});
   [[1.0,.4],[1.0,-.1]].forEach(([x,z])=>{const u=box(.3,.25,.4,M(0xb9c0c8,.25,.95),.2);u.position.set(x,0,z);b.add(u)});const l=new T.Mesh(new T.SphereGeometry(.07,10,8),glowM(0x39ff88));l.position.set(-.9,.15,-.6);b.add(l);leds.push(l);put(g,b,0,0,-.2);return b},
  SV:g=>{let m;['WEB','WHATSAPP','PANEL'].forEach((t,i)=>{const u=grp(box(1.5,.18,.55,M(0x101412,.4)),topPlane(1.0,.4,lbl(t,'#0b1210','#39ff88','bold 30px Consolas,monospace',256,96),.185),box(.42,.14,.38,M(0xb9c0c8,.25,.95),.07));u.children[2].position.x=.95;const o=put(g,u,-.6+(i%2)*1.2,-1+i*1.0,rnd(-.4,.4));m=m||o});return m},
  AB:g=>{const hp=new T.Group(),band=new T.Mesh(new T.TorusGeometry(.75,.08,10,36,Math.PI),M(0x111,.4));band.position.y=.08;band.rotation.x=-Math.PI/2;
   [-.75,.75].forEach(x=>{const c=cyl(.32,.32,.22,M(0x161a18,.4),.12);c.position.x=x;const r=new T.Mesh(new T.TorusGeometry(.3,.03,8,24),glowM(0x39ff88,.9));r.rotation.x=-Math.PI/2;r.position.set(x,.24,0);r.userData.ns=true;hp.add(c,r)});hp.add(band);put(g,hp,-.4,0,.3);
   const can=new T.Group(),cb=new T.Mesh(new T.CylinderGeometry(.42,.42,1.5,28,1,true),M(0xffffff,.35,.4,{map:canTex}));cb.position.y=.75;can.add(cb,cyl(.4,.42,.06,M(0xb9c0c8,.25,.95),1.52));put(g,can,1.9,.6);return hp},
  SK:g=>{const k=keyboard(4.0,1.4,0x0e0f10,0x222,true);const gl=box(4.1,.04,1.5,glowM(0x39ff88),.02);gl.userData.ns=true;k.add(gl);put(g,k,0,0,-.08);return k},
  EX:g=>{const sv=new T.Group();sv.add(box(1.4,2.8,2.0,M(0x0e1110,.35,.5),1.4));for(let i=0;i<9;i++){const l=new T.Mesh(new T.SphereGeometry(.045,8,6),glowM(i%4?0x39ff88:0x2fd2ff));l.position.set(-.45+(i%3)*.12,.6+(i/3|0)*.6,1.01);sv.add(l);leds.push(l)}
   [.9,1.5,2.1].forEach(y=>{const s=box(1.2,.04,.02,M(0x1f4d3a,.4),y);s.position.z=1.0;sv.add(s)});put(g,sv,0,0,-.3);return sv},
  FO:g=>{const bk=grp(box(2.4,.5,3.2,M(0x0b1210,.6),.25),topPlane(2.4,3.2,lbl('MANUAL\nDEL\nHACKER','#0b1210','#39ff88',`44px Consolas,monospace`,256,340),.505));put(g,bk,0,0,-.2);put(g,sheet(3.0,2.2,certTex,.04),2.6,1.0,.2);return bk},
  OR:g=>{const pr=new T.Group();pr.add(box(1.6,.8,1.4,M(0x111,.4),.4));const sl=box(1.2,.03,.1,glowM(0x39ff88),.81);sl.position.z=-.2;sl.userData.ns=true;pr.add(sl);put(g,pr,0,-.4);put(g,sheet(1.2,2.4,receiptTex,.05),0,1.3);return pr},
  XO:g=>{const c=put(g,sheet(3.0,1.72,cardFront,.02,.03),0,0,.15);const ly=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0,.05,-.9),new T.Vector3(-.8,.05,-2.2),new T.Vector3(.6,.05,-2.8),new T.Vector3(1.4,.05,-1.6)]),40,.05,6),M(0x111,.5));g.add(ly);return c},
  XS:g=>{const r=new T.Group();r.add(box(2.4,.4,1.4,M(0x111,.4,.3),.2));[-.9,0,.9].forEach((x,i)=>{const a=cyl(.06,.06,1.3,M(0x161616,.4),0);a.position.set(x,.95,-.6);a.rotation.z=(i-1)*.25;r.add(a)});
   for(let i=0;i<5;i++){const l=new T.Mesh(new T.SphereGeometry(.05,8,6),glowM(0x39ff88));l.position.set(-.8+i*.4,.41,.5);r.add(l);leds.push(l)}put(g,r,0,0,-.1);return r},
  CT:g=>{const d=new T.Group(),dish=new T.Mesh(new T.SphereGeometry(1.1,32,16,0,TAU,0,Math.PI*.38),M(0xc9ced6,.35,.5,{side:T.DoubleSide}));dish.rotation.x=-2.2;dish.position.set(0,1.4,0);
   const arm=cyl(.05,.05,1.1,M(0x888,.4),0);arm.position.set(0,1.75,.45);arm.rotation.x=.9;const tip=new T.Mesh(new T.SphereGeometry(.09,10,8),glowM(0x39ff88));tip.position.set(0,2.15,.85);
   d.add(cyl(.5,.6,.1,M(0x222,.4),.05),cyl(.08,.08,1.2,M(0x333,.4),.65),dish,arm,tip);leds.push(tip);put(g,d,0,0,.3);return d}}};
BUILD.oeste=OESTE_B;
const VMAIN={kraft:new Map(),cine:new Map(),pc:new Map(),hacker:new Map(),oeste:new Map()},CID=['PR','PO','PA','PB','SV','AB','SK','EX','FO','OR','XO','XS','CT'];
CHAP.forEach((cl,i)=>Object.keys(BUILD).forEach(w=>{const fn=BUILD[w][CID[i]];if(!fn)return;const g=new T.Group();g.visible=false;cl.add(g);VAR[w][i]=g;VMAIN[w].set(cl,fn(g))}));
export { CHAP, DECO, VAR, VMAIN, lbl };
