/* Objetos del taller, texturas de papel y estaciones (una toma por sección) */
import { G } from './estado.js';
import { S, T, TAU, lite } from './01-escena.js';
import { F, M, bars, brass, dark, ext, grp, noise, paper, poly, rnd, rr, steel, tex, wrap } from './02-materiales.js';
import { deskTex } from './03-mesa.js';
/* ---------- objetos ---------- */
function gear(r,teeth,depth=.32){const s=new T.Shape(),st=TAU/teeth,ri=r*.85;
 for(let i=0;i<teeth;i++){const a=i*st;[[ri,a],[r,a+st*.18],[r,a+st*.46],[ri,a+st*.64]].forEach(([rr2,aa],k)=>{const x=Math.cos(aa)*rr2,y=Math.sin(aa)*rr2;(i||k)?s.lineTo(x,y):s.moveTo(x,y)})}
 s.closePath();const h=new T.Path();h.absarc(0,0,r*.2,0,TAU,true);s.holes.push(h);
 for(let i=0;i<5;i++){const a=i/5*TAU,p=new T.Path();p.absarc(Math.cos(a)*r*.52,Math.sin(a)*r*.52,r*.15,0,TAU,true);s.holes.push(p)}
 const m=new T.Mesh(ext(s,depth,.04),brass),g=grp(m);g.userData.spin=m;return g}
/* tuerca hexagonal con chaflán (bisel ancho) y la rosca insinuada con un anillo interior */
function nut(r=.42){const s=poly(new T.Shape(),6,r*.94),h=new T.Path();h.absarc(0,0,r*.46,0,TAU,true);s.holes.push(h);
 const g=grp(new T.Mesh(ext(s,r*.42,r*.07),steel));const th=new T.Mesh(new T.TorusGeometry(r*.47,r*.035,6,32),steel);th.rotation.x=Math.PI/2;th.position.y=r*.28;g.add(th);return g}
/* llave combinada: mango que se adelgaza con nervio central, anillo de 12 puntas en un extremo y boca abierta a 15° en el otro */
function wrench(){const g=new T.Group(),L=5,a=-L/2+.55,b=L/2-.5;
 const h=new T.Shape();h.moveTo(a,-.26);h.quadraticCurveTo(0,-.19,b,-.24);h.lineTo(b,.24);h.quadraticCurveTo(0,.19,a,.26);h.closePath();
 g.add(new T.Mesh(ext(h,.12,.05),steel));
 const rib=new T.Shape();rib.moveTo(a+.35,-.08);rib.quadraticCurveTo(0,-.055,b-.35,-.07);rib.lineTo(b-.35,.07);rib.quadraticCurveTo(0,.055,a+.35,.08);rib.closePath();
 const rb=new T.Mesh(ext(rib,.03,.02),steel);rb.position.y=.12;g.add(rb);
 /* anillo: exterior redondo, interior de 12 puntas (estrella de 24 vértices) */
 const ring=new T.Shape();ring.absarc(0,0,.76,0,TAU,false);const st=new T.Path();for(let i=0;i<24;i++){const an=i/24*TAU,rr2=i%2?.44:.38;i?st.lineTo(Math.cos(an)*rr2,Math.sin(an)*rr2):st.moveTo(Math.cos(an)*rr2,Math.sin(an)*rr2)}st.closePath();ring.holes.push(st);
 const rm=new T.Mesh(ext(ring,.17,.05),steel);rm.position.x=-L/2;g.add(rm);
 /* boca abierta: arco exterior, mordazas rectas y garganta semicircular */
 const R=.68,hh=.29,al=Math.asin(hh/R),jx=Math.sqrt(R*R-hh*hh),o=new T.Shape();
 o.absarc(0,0,R,al,TAU-al,false);o.lineTo(-.02,-hh);o.absarc(-.02,0,hh,-Math.PI/2,Math.PI/2,true);o.lineTo(jx,hh);
 const om=new T.Mesh(ext(o,.17,.05),steel);om.position.x=L/2;om.rotation.y=-.26;g.add(om);
 g.traverse(m=>{if(m.isMesh)m.userData.pbr='metal'});return g}
const dialTex=tex(512,512,(g,w)=>{const c=w/2;g.fillStyle='#efe5cf';g.fillRect(0,0,w,w);noise(g,w,w,3000,.05);g.strokeStyle='#3a2a18';g.fillStyle='#3a2a18';
 for(let i=0;i<72;i++){const a=i/72*TAU,l=i%9===0?34:i%3===0?20:10;g.lineWidth=i%9===0?4:2;g.beginPath();g.moveTo(c+Math.cos(a)*(c-12),c+Math.sin(a)*(c-12));g.lineTo(c+Math.cos(a)*(c-12-l),c+Math.sin(a)*(c-12-l));g.stroke()}
 g.font=`64px ${F.w}`;g.textAlign='center';g.textBaseline='middle';[['N',0,-1],['E',1,0],['S',0,1],['O',-1,0]].forEach(([t,x,y])=>{g.fillStyle=t==='N'?'#9e2a1e':'#3a2a18';g.fillText(t,c+x*(c-92),c+y*(c-92))});
 g.strokeStyle='rgba(58,42,24,.5)';g.lineWidth=2;g.beginPath();g.arc(c,c,c-120,0,TAU);g.stroke()});
function compass(){const g=new T.Group(),b=new T.Mesh(new T.CylinderGeometry(1.15,1.2,.28,48),brass);b.position.y=.14;g.add(b);
 const ring=new T.Mesh(new T.TorusGeometry(1.1,.07,12,48),brass);ring.rotation.x=Math.PI/2;ring.position.y=.3;g.add(ring);
 const dial=new T.Mesh(new T.CircleGeometry(1.02,48),M(0xffffff,.7,0,{map:dialTex}));dial.rotation.x=-Math.PI/2;dial.position.y=.285;g.add(dial);
 const nd=new T.Group(),n1=new T.Mesh(new T.ConeGeometry(.1,.85,4),M(0xb3261e,.4)),n2=new T.Mesh(new T.ConeGeometry(.1,.85,4),M(0xf2efe8,.4));
 n1.rotation.x=-Math.PI/2;n1.position.z=-.42;n2.rotation.x=Math.PI/2;n2.position.z=.42;nd.add(n1,n2,new T.Mesh(new T.CylinderGeometry(.08,.08,.08,16),brass));nd.position.y=.34;nd.scale.y=.4;g.add(nd);
 const gl=new T.Mesh(new T.CylinderGeometry(1.03,1.03,.03,48),M(0xffffff,.04,0,{transparent:true,opacity:.14}));gl.position.y=.42;gl.userData.ns=true;g.add(gl);
 const lp=new T.Mesh(new T.TorusGeometry(.22,.06,10,24),brass);lp.position.set(0,.16,-1.34);lp.rotation.x=Math.PI/2;g.add(lp);
 /* bisel moleteado (estrías finas alrededor) y cristal ligeramente abombado */
 if(!lite){const kn=new T.InstancedMesh(new T.BoxGeometry(.035,.2,.06),brass,72),o3=new T.Object3D();for(let i=0;i<72;i++){const an=i/72*TAU;o3.position.set(Math.cos(an)*1.17,.16,Math.sin(an)*1.17);o3.rotation.set(0,-an,0);o3.updateMatrix();kn.setMatrixAt(i,o3.matrix)}g.add(kn);
  const dome=new T.Mesh(new T.SphereGeometry(1.03,48,12,0,TAU,0,.32),M(0xffffff,.02,0,{transparent:true,opacity:.12}));dome.scale.y=.35;dome.position.y=.33;dome.userData.ns=true;g.add(dome);gl.visible=false}
 g.userData.needle=nd;return g}
/* lápiz: cuerpo hexagonal pintado con su nombre impreso, madera tallada, mina, virola con estrías y borrador redondeado */
const PENCIL_TX={};
function pencil(col=0xe0a526,L=4){const g=new T.Group(),y=.15,k=col.toString(16);
 const tx=PENCIL_TX[k]||(PENCIL_TX[k]=tex(512,64,(c,w,h)=>{c.fillStyle='#'+k.padStart(6,'0');c.fillRect(0,0,w,h);c.fillStyle='rgba(0,0,0,.08)';for(let i=0;i<6;i++)c.fillRect(i*w/6,0,2,h);
  c.save();c.translate(w*.62,h*.5);c.fillStyle='#1d1a17';c.font=`bold 15px ${F.m}`;c.textAlign='center';c.textBaseline='middle';c.fillText('TRIKIS · HB · 2',0,0);c.restore()}));
 const body=new T.CylinderGeometry(.14,.14,L,6,1,true);
 const parts=[[body,M(0xffffff,.55,0,{map:tx}),0,1],[new T.CylinderGeometry(0,.14,.46,6,1,true),M(0xe8c99a,.8),L/2+.23,-1],[new T.ConeGeometry(.05,.16,12),dark,L/2+.38,-1],
  [new T.CylinderGeometry(.152,.152,.32,24),steel,-L/2-.16,1],[new T.CylinderGeometry(.148,.148,.2,24),M(0xd9776e,.85),-L/2-.42,1]];
 parts.forEach(([geo,mat,x,dir])=>{const m=new T.Mesh(geo,mat);m.rotation.z=dir<0?-Math.PI/2:Math.PI/2;m.position.set(x,y,0);g.add(m)});
 /* estrías de la virola y punta redonda del borrador */
 [-.06,0,.06].forEach(d=>{const r=new T.Mesh(new T.TorusGeometry(.152,.012,6,24),steel);r.rotation.y=Math.PI/2;r.position.set(-L/2-.16+d,y,0);g.add(r)});
 const tip=new T.Mesh(new T.SphereGeometry(.148,24,12,0,TAU,0,Math.PI/2),M(0xd9776e,.85));tip.rotation.z=Math.PI/2;tip.position.set(-L/2-.52,y,0);tip.scale.y=.45;g.add(tip);
 return g}
/* taza: pie con canto, pared con grosor, borde redondeado y asa curva de verdad (tubo sobre una curva) */
function mug(col=0xe9e2d3){const pts=[[0,0],[.68,0],[.75,.02],[.79,.07],[.8,.18],[.8,1.42],[.795,1.47],[.77,1.5],[.74,1.5],[.715,1.47],[.71,1.4],[.71,.22],[.67,.16],[0,.15]].map(([x,y])=>new T.Vector2(x,y)),mat=M(col,.32,0,{side:T.DoubleSide});
 const g=grp(new T.Mesh(new T.LatheGeometry(pts,40),mat));
 const cv=new T.CatmullRomCurve3([[.76,1.2,0],[1.08,1.18,0],[1.2,.92,0],[1.14,.6,0],[.95,.46,0],[.76,.44,0]].map(([x,y,z])=>new T.Vector3(x,y,z)));
 const h=new T.Mesh(new T.TubeGeometry(cv,40,.085,12,false),mat);h.scale.z=1.15;g.add(h);
 const cf=new T.Mesh(new T.CircleGeometry(.71,40),M(0x3b2312,.08));cf.rotation.x=-Math.PI/2;cf.position.y=1.24;g.add(cf);return g}
function sheet(w,h,map,curl=.08,lift=.02){const geo=new T.PlaneGeometry(w,h,14,1);geo.rotateX(-Math.PI/2);const p=geo.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i)/(w/2);p.setY(i,curl*x*x*x*x+lift)}geo.computeVertexNormals();
 return grp(new T.Mesh(geo,M(0xffffff,.92,0,{map,side:T.DoubleSide})))}
/* caja con aristas redondeadas: un rectángulo redondeado extruido con bisel suave arriba y abajo */
const RBC={};
function rbox(w,h,d){const r=Math.min(.085,Math.min(w,h,d)*.26),k=w.toFixed(3)+'_'+h.toFixed(3)+'_'+d.toFixed(3);if(RBC[k])return RBC[k];
 const iw=Math.max(.002,w-2*r),id=Math.max(.002,d-2*r),cr=Math.max(.0005,Math.min(iw,id)*.22,0);
 const s=rr(new T.Shape(),-iw/2,-id/2,iw,id,Math.min(cr,iw/2-.0001,id/2-.0001));
 const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,h-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:3,curveSegments:5});
 g.rotateX(-Math.PI/2);g.translate(0,r-h/2,0);g.computeBoundingBox();return RBC[k]=g}
function box(w,h,d,mat,y=h/2){const m=new T.Mesh(mat&&mat.map?new T.BoxGeometry(w,h,d):rbox(w,h,d),mat);m.position.y=y;return m}
function topPlane(w,d,map,y,emis){const m=new T.Mesh(new T.PlaneGeometry(w,d),M(0xffffff,.5,0,emis?{map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.85}:{map}));m.rotation.x=-Math.PI/2;m.position.y=y;return m}

/* Texturas de papel */
const gacetaTex=paper(512,660,'#efe3c8',(g,w,h)=>{g.fillStyle='#2e271a';g.textAlign='center';g.font=`62px ${F.h}`;g.fillText('LA GACETA',w/2,82);
 g.fillRect(30,100,w-60,3);g.font=`16px ${F.m}`;g.fillText('EDICIÓN ESPECIAL · USAC · 2026',w/2,126);g.fillRect(30,140,w-60,1.5);
 g.font=`700 38px ${F.s}`;g.textAlign='left';const y=wrap(g,'Un estudiante, mil líneas de código',34,196,w-68,42);
 g.fillStyle='#b9ab8c';g.fillRect(34,y,w*.42,170);g.fillStyle='#8c7c5c';g.font=`54px ${F.d}`;g.textAlign='center';g.fillText('</>',34+w*.21,y+105);
 bars(g,w*.42+52,y+6,w*.5-56,9,19,'rgba(46,39,26,.55)');bars(g,34,y+192,w/2-50,14,19,'rgba(46,39,26,.5)');bars(g,w/2+16,y+192,w/2-50,14,19,'rgba(46,39,26,.5)')});
const matTex=tex(1024,780,(g,w,h)=>{g.fillStyle='#2f5b4d';g.fillRect(0,0,w,h);noise(g,w,h,8000,.05);
 for(let x=0;x<=w;x+=32){g.strokeStyle=x%160===0?'rgba(235,240,220,.42)':'rgba(235,240,220,.16)';g.lineWidth=x%160===0?2:1;g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
 for(let y=0;y<=h;y+=32){g.strokeStyle=y%160===0?'rgba(235,240,220,.42)':'rgba(235,240,220,.16)';g.lineWidth=y%160===0?2:1;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
 g.strokeStyle='rgba(235,240,220,.3)';g.lineWidth=2;g.beginPath();g.moveTo(0,h);g.lineTo(h,0);g.stroke();g.beginPath();g.arc(w-170,170,120,0,TAU);g.stroke();
 g.fillStyle='rgba(235,240,220,.55)';g.font=`18px ${F.m}`;for(let x=32;x<w;x+=160)g.fillText(String(x/32|0),x+4,22)});
/* pantalla del celular: la tienda Olorosos (catálogo de perfumes con filtros) */
const shopTex=tex(360,720,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);g.fillStyle='#0d0d0d';g.fillRect(0,0,w,26);g.fillStyle='#e9dfcf';g.font=`10px ${F.d}`;g.textAlign='center';g.fillText('PERFUMES 100% ORIGINALES',w/2,17);
 g.fillStyle='#efe7da';g.fillRect(0,26,w,58);g.fillStyle='#111';g.font=`32px ${F.s}`;g.fillText('Olorosos',w/2,66);g.textAlign='left';
 ['Decant','Marca','Aroma','Precio'].forEach((t,i)=>{const x=16+i*84;g.lineWidth=1.5;g.strokeStyle='#bbb';g.fillStyle='#fff';g.fillRect(x,100,76,28);g.strokeRect(x,100,76,28);g.fillStyle='#222';g.font=`14px ${F.d}`;g.fillText(t+' ▾',x+8,119)});
 const B=[['French Avenue','Liquid Brun','39.99','#8a3a1f','#c9a25a'],['Rabbane','1 Million Black','64.99','#151515','#c9a14a'],['Lattafa','Khamrah Qahwa','34.99','#b8862e','#e8e4dc'],['Afnan','Supremacy C.E','39.99','#c9c9c6','#1a1a1a']];
 B.forEach(([br,nm,pr,c1,c2],i)=>{const x=16+(i%2)*168,y=144+(i/2|0)*246;g.fillStyle='#efe9df';g.fillRect(x,y,160,180);
  const bx=x+56,by=y+50;g.fillStyle=c2;g.fillRect(bx+14,by-22,20,22);g.fillStyle=c1;g.fillRect(bx,by,48,96);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(bx+6,by+6,6,84);   /* frasco simple */
  g.textAlign='center';g.fillStyle='#777';g.font=`10px ${F.d}`;g.fillText(br.toUpperCase(),x+80,y+198);g.fillStyle='#111';g.font=`italic 17px ${F.s}`;g.fillText(nm,x+80,y+218);g.fillStyle='#555';g.font=`12px ${F.d}`;g.fillText('desde Q'+pr,x+80,y+236);g.textAlign='left'});
 g.fillStyle='#25d366';g.fillRect(22,h-82,w-44,52);g.fillStyle='#06361a';g.font=`700 20px ${F.d}`;g.textAlign='center';g.fillText('Pedir por WhatsApp',w/2,h-49)});
const receiptTex=paper(300,560,'#fbfaf6',(g,w,h)=>{g.fillStyle='#2b2b2b';g.textAlign='center';g.font=`26px ${F.m}`;g.fillText('PEDIDO',w/2,52);g.font=`18px ${F.m}`;g.fillText('#00167',w/2,80);
 g.textAlign='left';[['Khamrah Qahwa 10ml','34.99'],['Liquid Brun 5ml','39.99'],['Envío','25.00']].forEach(([a,b],i)=>{g.fillText(a,20,140+i*38);g.textAlign='right';g.fillText(b,w-20,140+i*38);g.textAlign='left'});
 g.fillRect(20,262,w-40,2);g.font=`24px ${F.m}`;g.fillText('TOTAL',20,300);g.textAlign='right';g.fillText('Q 99.98',w-20,300);g.textAlign='center';g.font=`17px ${F.m}`;g.fillText('Enviado por WhatsApp',w/2,360);
 for(let x=24;x<w-24;x+=6)g.fillRect(x,400,Math.random()<.5?2:4,70)});
const sticky=(col,txt,sub)=>paper(256,256,col,(g,w)=>{g.fillStyle='rgba(0,0,0,.06)';g.fillRect(0,0,w,34);g.fillStyle='#2a2116';g.textAlign='center';g.font=`44px ${F.m}`;g.fillText(txt,w/2,128);g.font=`22px ${F.m}`;g.fillText(sub,w/2,178)});
const keyTex=t=>tex(128,128,(g,w)=>{g.fillStyle='#efe9dd';g.fillRect(0,0,w,w);g.fillStyle='#2a2116';g.font=`${t.length>2?34:46}px ${F.h}`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,w/2+2)});
const noteTex=tex(512,660,(g,w,h)=>{g.fillStyle='#1f3a5f';g.fillRect(0,0,w,h);noise(g,w,h,6000,.06);g.fillStyle='#f3ecdc';g.fillRect(90,200,w-150,190);g.fillStyle='#1f3a5f';g.textAlign='center';
 g.font=`52px ${F.h}`;g.fillText('USAC',90+(w-150)/2,272);g.font=`22px ${F.m}`;g.fillText('Ingeniería en Ciencias',90+(w-150)/2,318);g.fillText('y Sistemas',90+(w-150)/2,346);
 g.fillStyle='#0d1a2b';for(let y=40;y<h;y+=46){g.beginPath();g.arc(36,y,9,0,TAU);g.fill()}});
const certTex=paper(640,460,'#f6efdd',(g,w,h)=>{g.strokeStyle='#8a6a2a';g.lineWidth=6;g.strokeRect(22,22,w-44,h-44);g.lineWidth=2;g.strokeRect(36,36,w-72,h-72);g.fillStyle='#3a2a18';g.textAlign='center';
 g.font=`54px ${F.w}`;g.fillText('Certificado',w/2,122);g.font=`20px ${F.m}`;g.fillText('otorgado a',w/2,170);g.font=`italic 44px ${F.s}`;g.fillText('Gabriel Solís',w/2,228);
 g.fillRect(w/2-170,246,340,1.5);bars(g,w/2-180,282,360,3,22,'rgba(58,42,24,.45)')});
const crtTex=tex(512,384,(g,w,h)=>{g.fillStyle='#0b1a0f';g.fillRect(0,0,w,h);g.fillStyle='#7dff9a';g.font=`36px ${F.m}`;g.fillText('GS-OS v1.0',30,70);g.font=`24px ${F.m}`;
 ['> iniciando escritorio 3D…','> lab_binario   [ok]','> monitor       [ok]','> editor_js     [ok]','> listo_'].forEach((t,i)=>g.fillText(t,30,128+i*44));
 g.fillStyle='rgba(0,0,0,.25)';for(let y=0;y<h;y+=4)g.fillRect(0,y,w,2)});
const floppyTex=tex(400,300,(g,w,h)=>{g.fillStyle='#f4f1ea';g.fillRect(0,0,w,h);g.fillStyle='#c0392b';g.fillRect(0,0,w,26);g.fillStyle='#2a2116';g.font=`40px ${F.h}`;g.fillText('GALERÍA 3D',24,98);
 g.font=`24px ${F.m}`;g.fillText('nivel 1 · proyectos',24,146);g.fillStyle='rgba(42,33,22,.25)';for(let y=180;y<h-20;y+=34)g.fillRect(24,y,w-48,2)});
const pcbTex=tex(512,352,(g,w,h)=>{g.fillStyle='#1d5a3a';g.fillRect(0,0,w,h);g.strokeStyle='#c9a24a';g.lineWidth=4;g.lineCap='round';
 for(let i=0;i<22;i++){let x=rnd(10,w-10),y=rnd(10,h-10);g.beginPath();g.moveTo(x,y);for(let k=0;k<3;k++){Math.random()<.5?x+=rnd(-120,120):y+=rnd(-90,90);g.lineTo(x,y)}g.stroke();g.fillStyle='#e0c070';g.beginPath();g.arc(x,y,6,0,TAU);g.fill()}
 g.fillStyle='rgba(255,255,255,.75)';g.font=`22px ${F.m}`;g.fillText('ESTADO EN VIVO  rev.B',18,h-18)});
const envTex=paper(600,400,'#d9b98a',(g,w,h)=>{g.strokeStyle='rgba(80,50,20,.45)';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(w/2,h*.58);g.lineTo(w,0);g.stroke();
 g.fillStyle='#b33a2a';g.fillRect(w-120,30,84,100);g.fillStyle='#f4e7cf';g.font=`46px ${F.h}`;g.textAlign='center';g.fillText('GT',w-78,98);
 g.fillStyle='#2a1c0f';g.textAlign='left';g.font=`34px ${F.m}`;g.fillText('¿Hablamos?',60,h-110);g.font=`22px ${F.m}`;g.fillText('De: Gabriel Solís · Guatemala',60,h-66)});

/* ---------- estaciones: los objetos de cada sección ---------- */
/* =====================================================================
   MUNDO CINEMATOGRÁFICO: cada sección (y cada proyecto) es un capítulo con
   su propia toma de cámara. El scroll lleva la cámara de un objeto al siguiente.
   ===================================================================== */
const world=new T.Group();S.add(world);
const tools=[],spinners=[],needles=[],leds=[],shots=[],heroDrop=[];
function put(g,o,x,z,ry=0,tool=true){o.traverse(m=>{if(m.isMesh){m.castShadow=!m.userData.ns;m.receiveShadow=true}});o.position.set(x,0,z);o.rotation.y=ry;
 Object.assign(o.userData,{ph:Math.random()*TAU,lift:0,bx:x,bz:z,br:ry});g.add(o);if(tool)tools.push(o);return o}
function cluster(x,z){const g=new T.Group();g.position.set(x,0,z);world.add(g);return g}
/* una toma: qué elemento de la página la activa, a qué objeto mira y desde dónde (azimut, elevación, distancia) */
function shot(sel,obj,o){shots.push(Object.assign({sel,obj,az:.3,el:.82,d:8.5,fy:.4},o||{}))}

/* --- 00 · Hero: la base de corte con La Gaceta, engranes, brújula y herramientas (se arman al llegar) --- */
const HC=cluster(0,0);
const blueTex=tex(1024,780,(g,w,h)=>{g.fillStyle='#34506b';g.fillRect(0,0,w,h);for(let i=0;i<7;i++){const x=rnd(0,w),y=rnd(0,h),r=rnd(80,220),gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(200,170,110,.22)');gr.addColorStop(1,'rgba(200,170,110,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}noise(g,w,h,14000,.08);g.strokeStyle='rgba(225,236,255,.16)';g.lineWidth=1;for(let x=0;x<=w;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=0;y<=h;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
 g.strokeStyle='rgba(236,226,200,.78)';g.lineWidth=3;const cx=w*.68,cy=h*.42;g.beginPath();g.arc(cx,cy,150,0,TAU);g.stroke();g.beginPath();g.arc(cx,cy,40,0,TAU);g.stroke();for(let i=0;i<16;i++){const a=i/16*TAU;g.beginPath();g.moveTo(cx+Math.cos(a)*150,cy+Math.sin(a)*150);g.lineTo(cx+Math.cos(a)*185,cy+Math.sin(a)*185);g.stroke()}
 g.setLineDash([10,8]);g.beginPath();g.moveTo(cx-230,cy);g.lineTo(cx+230,cy);g.moveTo(cx,cy-230);g.lineTo(cx,cy+230);g.stroke();g.setLineDash([]);g.fillStyle='rgba(235,242,255,.9)';g.font=`26px ${F.m}`;g.fillText('Ø 340 mm',cx+160,cy-170);
 g.strokeRect(24,h-130,380,106);g.font=`22px ${F.m}`;g.fillText('PLANO Nº 26 · ENGRANE',40,h-90);g.fillText('TALLER G. SOLÍS · 1989',40,h-50)});
put(HC,sheet(8.6,6.6,blueTex,0,.018),0,0,.04,false);
const casTex=tex(512,320,(g,w,h)=>{g.fillStyle='#2b2b2b';g.fillRect(0,0,w,h);g.fillStyle='#efe3c4';g.fillRect(30,24,w-60,170);g.fillStyle='#c8211f';g.fillRect(30,24,w-60,22);g.fillStyle='#2a1c0f';g.font=`italic 44px ${F.s}`;g.fillText('Mix · 1989',56,112);
 g.font=`20px ${F.m}`;g.fillText('LADO A',56,160);[[150,236],[w-150,236]].forEach(([x,y])=>{g.fillStyle='#111';g.beginPath();g.arc(x,y,44,0,TAU);g.fill();g.fillStyle='#ddd';g.beginPath();g.arc(x,y,18,0,TAU);g.fill();g.fillStyle='#111';for(let i=0;i<6;i++){const a=i/6*TAU;g.fillRect(x+Math.cos(a)*12-3,y+Math.sin(a)*12-3,6,6)}});g.fillStyle='#4a3a2a';g.fillRect(200,220,w-400,34)});
/* cassette: carcasa redondeada, etiqueta, ventana ahumada, 5 tornillos y las ranuras del canto */
const CAS_SCREW=M(0xb9bec4,.3,.9),CAS_WIN=M(0x111111,.05,0,{transparent:true,opacity:.55});
const cassette=()=>{const g=grp(box(1.9,.2,1.2,M(0x2b2b2b,.4)),topPlane(1.84,1.14,casTex,.205));
 const win=new T.Mesh(new T.PlaneGeometry(.7,.2),CAS_WIN);win.rotation.x=-Math.PI/2;win.position.set(0,.208,.12);win.userData.ns=true;g.add(win);
 [[-.86,-.52],[.86,-.52],[-.86,.52],[.86,.52],[0,.5]].forEach(([x,z])=>{const s=new T.Mesh(new T.CylinderGeometry(.035,.035,.02,12),CAS_SCREW);s.position.set(x,.212,z);g.add(s)});
 for(let i=0;i<5;i++){const r=new T.Mesh(new T.BoxGeometry(.03,.07,.04),M(0x1a1a1a,.6));r.position.set(-.35+i*.175,.1,.6);g.add(r)}
 return g};
put(HC,cassette(),-3.4,3.6,.5);{const c2=cassette();c2.children.forEach(m=>m.position.y+=.21);put(HC,c2,-3.3,3.7,.3)}
/* aceitera de taller: lata con costuras, cuello cónico, tapa, pico afinado con punta de latón y palanca de bombeo */
{const oil=new T.Group(),red=M(0x8e1f1a,.45,.4),br=M(0xc9973f,.3,.9),pts=[[0,0],[.6,0],[.645,.03],[.66,.08],[.66,.5],[.645,.545],[.52,.76],[.27,.9],[.21,.93],[.2,.98],[0,.98]].map(([x,y])=>new T.Vector2(x,y));
 oil.add(new T.Mesh(new T.LatheGeometry(pts,28),red));
 [.08,.5].forEach(y=>{const s=new T.Mesh(new T.TorusGeometry(.66,.018,6,48),red);s.rotation.x=Math.PI/2;s.position.y=y;oil.add(s)});
 const cap=new T.Mesh(new T.CylinderGeometry(.21,.22,.12,24),br);cap.position.y=1.03;oil.add(cap);
 const sp=new T.Mesh(new T.CylinderGeometry(.022,.075,1.25,16),br);sp.position.set(.36,1.4,0);sp.rotation.z=-.62;oil.add(sp);
 const tip=new T.Mesh(new T.SphereGeometry(.03,12,8),br);tip.position.set(.72,1.92,0);oil.add(tip);
 const lev=new T.Mesh(new T.BoxGeometry(.5,.05,.14),br);lev.position.set(-.38,1.02,0);lev.rotation.z=.32;oil.add(lev);
 oil.scale.setScalar(.72);put(HC,oil,5.4,2.3)}
const gz=put(HC,sheet(3.5,4.5,gacetaTex,.12,.07),-1.4,-.8,.16);
const g1=gear(1.7,16),g2=gear(.95,9);put(HC,g1,2.2,-2.3);put(HC,g2,2.2+1.62,-2.3+1.72,.18);spinners.push([g1,1],[g2,-16/9]);
const cmp=compass();put(HC,cmp,-2.5,2.5,.3);needles.push(cmp);
put(HC,wrench(),1.4,2.7,-.55);put(HC,nut(),-3.4,-2.9,.4);put(HC,nut(.34),3.6,1.2,.1);put(HC,pencil(),-.8,4.1,.28);
HC.children.forEach(o=>{if(tools.includes(o))heroDrop.push(o)});
shot('#hero',HC,{az:.12,el:.98,d:14.6,fy:0,fx:1.1});

/* =====================================================================
   MUNDOS: cada uno cambia la escena del inicio, la mesa y la luz
   (taller = el de siempre · cine · computadora · hacker · oeste)
   ===================================================================== */
const HEROES={kraft:{g:HC,drop:heroDrop.slice(),anc:[[g1,0,.55,0],[g2,0,.45,0],[cmp,0,.5,0],[gz,0,.2,.6]]}};
function heroOf(name,build){const g=cluster(0,0),before=tools.length;const anc=build(g);const drop=tools.slice(before).filter(o=>o.parent===g);g.visible=false;HEROES[name]={g,drop,anc}}
/* --- CINE: claqueta, rollo de película, palomitas y boletos --- */
const clapTex=tex(512,352,(g,w,h)=>{g.fillStyle='#161616';g.fillRect(0,0,w,h);noise(g,w,h,5000,.06);g.strokeStyle='rgba(240,240,240,.7)';g.lineWidth=3;
 g.strokeRect(20,20,w-40,h-40);g.beginPath();g.moveTo(20,130);g.lineTo(w-20,130);g.moveTo(20,236);g.lineTo(w-20,236);g.moveTo(w/2,130);g.lineTo(w/2,h-20);g.stroke();
 g.fillStyle='#f2f2f2';g.font=`40px ${F.h}`;g.fillText('GABRIEL SOLÍS',40,94);g.font=`20px ${F.m}`;g.fillText('ESCENA',40,166);g.fillText('TOMA',w/2+20,166);g.fillText('DIRECTOR',40,272);g.fillText('FECHA',w/2+20,272);
 g.font=`54px ${F.w}`;g.fillText('01',60,222);g.fillText('26',w/2+40,222);g.font=`24px ${F.m}`;g.fillText('USAC',60,316);g.fillText('2026',w/2+40,316)});
const stripeTex=tex(256,32,(g,w,h)=>{for(let x=-h;x<w+h;x+=32){g.fillStyle='#f2f2f2';g.beginPath();g.moveTo(x,h);g.lineTo(x+16,0);g.lineTo(x+32,0);g.lineTo(x+16,h);g.fill()}g.globalCompositeOperation='destination-over';g.fillStyle='#111';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'});
const popTex=tex(256,128,(g,w,h)=>{for(let x=0;x<w;x+=32){g.fillStyle=(x/32)%2?'#f4efe6':'#c8211f';g.fillRect(x,0,32,h)}g.fillStyle='#f4efe6';g.fillRect(0,46,w,36);g.fillStyle='#c8211f';g.font=`26px ${F.h}`;g.textAlign='center';g.fillText('POP',w/4,74);g.fillText('CORN',w*3/4,74)},null);
popTex.wrapS=T.RepeatWrapping;popTex.repeat.set(2,1);
const ticketTex=paper(400,180,'#f1d9a8',(g,w,h)=>{g.fillStyle='#b3261e';g.fillRect(0,0,70,h);g.save();g.translate(44,h/2);g.rotate(-Math.PI/2);g.fillStyle='#fff2df';g.font=`18px ${F.m}`;g.textAlign='center';g.fillText('Nº 0026',0,0);g.restore();
 g.fillStyle='#2a1c0f';g.font=`34px ${F.w}`;g.fillText('ADMISIÓN',96,70);g.font=`18px ${F.m}`;g.fillText('FUNCIÓN: PORTAFOLIO',98,108);g.fillText('SALA 1 · FILA G · ASIENTO S',98,138);
 g.fillStyle='rgba(42,28,15,.4)';for(let y=10;y<h;y+=14)g.fillRect(w-26,y,4,7)});
const filmTex=tex(512,96,(g,w,h)=>{g.fillStyle='#141210';g.fillRect(0,0,w,h);g.fillStyle='#e8dcc4';for(let x=8;x<w;x+=28){g.fillRect(x,6,14,10);g.fillRect(x,h-16,14,10)}
 for(let x=10;x<w;x+=124){g.fillStyle='#3a2e22';g.fillRect(x,24,110,48);g.fillStyle='rgba(230,180,80,.5)';g.fillRect(x+10,34,90,28)}});
heroOf('cine',g=>{
 const clap=new T.Group(),slate=box(3.4,.22,2.3,M(0x161616,.6),.11),face=topPlane(3.2,2.1,clapTex,.225);clap.add(slate,face);
 const arm=new T.Group();arm.position.set(0,.24,-1.15);arm.rotation.x=.55;const top=box(3.4,.14,.5,M(0xffffff,.5,0,{map:stripeTex}),.07);top.position.z=.25;arm.add(top);clap.add(arm);put(g,clap,-1.6,.2,.12);
 const reel=new T.Group(),rs=new T.Shape();rs.absarc(0,0,1.55,0,TAU,false);for(let i=0;i<5;i++){const a=i/5*TAU,p=new T.Path();p.absarc(Math.cos(a)*.85,Math.sin(a)*.85,.36,0,TAU,true);rs.holes.push(p)}
 const hub=new T.Path();hub.absarc(0,0,.14,0,TAU,true);rs.holes.push(hub);const d1=new T.Mesh(ext(rs,.06),M(0x9aa0a6,.3,.9));const d2=d1.clone();d2.position.y=.5;
 const core=new T.Mesh(new T.CylinderGeometry(1.15,1.15,.44,40),M(0x1b1712,.5));core.position.y=.28;const rin=new T.Group();rin.add(d1,d2,core);reel.add(rin);reel.userData.spin=rin;put(g,reel,2.4,-2.0,.2);spinners.push([reel,.35]);
 put(g,sheet(5.4,.9,filmTex,.04,.03),2.0,.9,-.55,false);
 const pop=new T.Group(),pts=[[0,0],[.78,0],[1.02,1.7],[.96,1.72],[.72,.06],[0,.06]].map(([x,y])=>new T.Vector2(x,y)),bucket=new T.Mesh(new T.LatheGeometry(pts,36),M(0xffffff,.55,0,{map:popTex,side:T.DoubleSide}));pop.add(bucket);
 {const kim=new T.InstancedMesh(new T.IcosahedronGeometry(.15,0),M(0xf3df9c,.8),46),o3=new T.Object3D();for(let i=0;i<46;i++){const r=Math.sqrt(Math.random())*.9,a=Math.random()*TAU;o3.position.set(Math.cos(a)*r,1.66+Math.random()*.35*(1-r),Math.sin(a)*r);o3.rotation.set(rnd(0,3),rnd(0,3),0);o3.updateMatrix();kim.setMatrixAt(i,o3.matrix)}pop.add(kim)}
 put(g,pop,3.2,2.2);const t1=put(g,sheet(2.4,1.08,ticketTex,.05,.04),-2.2,2.6,.35);put(g,sheet(2.4,1.08,ticketTex,.05,.06),-1.2,3.3,-.15);
 return [[clap,0,.4,-.4],[reel,0,.7,0],[pop,0,1.9,0],[t1,0,.15,0]]});
/* --- COMPUTADORA: monitor CRT, teclado, ratón y disquetes --- */
const dosTex=tex(512,384,(g,w,h)=>{const sky=g.createLinearGradient(0,0,0,h*.7);sky.addColorStop(0,'#2a6fd6');sky.addColorStop(1,'#9fd0ff');g.fillStyle=sky;g.fillRect(0,0,w,h);
 g.fillStyle='#4fa83a';g.beginPath();g.moveTo(0,h*.62);g.quadraticCurveTo(w*.35,h*.42,w,h*.6);g.lineTo(w,h);g.lineTo(0,h);g.fill();g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.ellipse(w*.72,h*.2,60,16,0,0,TAU);g.ellipse(w*.8,h*.24,44,12,0,0,TAU);g.fill();
 g.fillStyle='#ece9d8';g.fillRect(110,70,300,170);const tb=g.createLinearGradient(0,70,0,98);tb.addColorStop(0,'#0058e6');tb.addColorStop(.5,'#3a93ff');tb.addColorStop(1,'#0050d0');g.fillStyle=tb;g.fillRect(110,70,300,28);
 g.fillStyle='#e04343';g.fillRect(384,74,20,20);g.fillStyle='#fff';g.font='bold 16px Tahoma,Verdana,sans-serif';g.fillText('GABRIEL.EXE',120,90);g.fillText('×',389,90);
 g.fillStyle='#14171f';g.font='16px Tahoma,Verdana,sans-serif';['Desarrollador web','Estudiante USAC','7 proyectos · 6 lenguajes'].forEach((s,i)=>g.fillText(s,126,128+i*30));
 const bar=g.createLinearGradient(0,h-34,0,h);bar.addColorStop(0,'#3a7bf0');bar.addColorStop(1,'#1d4fc4');g.fillStyle=bar;g.fillRect(0,h-34,w,34);
 g.fillStyle='#3c9a2e';g.beginPath();g.roundRect?g.roundRect(0,h-34,110,34,[0,14,14,0]):g.rect(0,h-34,110,34);g.fill();g.fillStyle='#fff';g.font='italic bold 18px Tahoma,sans-serif';g.fillText('inicio',26,h-11);
 g.fillStyle='#bfe0ff';g.font='13px Tahoma,sans-serif';g.fillText('12:00',w-50,h-12);[[24,24],[24,84]].forEach(([x,y])=>{g.fillStyle='#ffe28a';g.fillRect(x+8,y,28,24);g.fillStyle='#fff';g.font='11px Tahoma';g.fillText(y<50?'Mis proyectos':'Papelera',x-6,y+40)})});
const crtGrp=(screenTex,bodyCol)=>{const m=new T.Group();m.add(box(3.0,2.5,2.6,M(bodyCol,.55),1.25));const s=new T.Mesh(new T.PlaneGeometry(2.4,1.8),M(0xffffff,.3,0,{map:screenTex,emissive:0xffffff,emissiveMap:screenTex,emissiveIntensity:.85}));s.position.set(0,1.32,1.31);m.add(s);
 const st=box(1.6,.2,1.4,M(bodyCol,.6),.1);m.add(st);return m};
function keyboard(w,d,baseCol,keyCol,colorful){const k=new T.Group();k.add(box(w,.16,d,M(baseCol,.55)));const cols=Math.round(w/.3),rows=Math.round(d/.32),kg=rbox(.24,.1,.24);
 const im=new T.InstancedMesh(kg,M(0xffffff,colorful?.3:.6,0,colorful?{emissive:0x111111}:{}),cols*rows),mm=new T.Matrix4(),cc=new T.Color();let n=0;
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){mm.makeTranslation(-w/2+.17+c*((w-.34)/(cols-1)),.21,-d/2+.18+r*((d-.36)/Math.max(1,rows-1)));im.setMatrixAt(n,mm);
  if(colorful)cc.setHSL((c/cols+r*.06)%1,.9,.55);else cc.set(keyCol);im.setColorAt(n++,cc)}k.add(im);return k}
const cdTex=tex(256,256,(g,w)=>{const c=w/2;if(g.createConicGradient){const gr=g.createConicGradient(0,c,c);['#ff8a8a','#ffe08a','#8affa0','#8adfff','#c08aff','#ff8ad8','#ff8a8a'].forEach((col,i,a)=>gr.addColorStop(i/(a.length-1),col));g.fillStyle=gr}else g.fillStyle='#c8d0d8';
 g.beginPath();g.arc(c,c,c,0,TAU);g.fill();g.fillStyle='rgba(225,230,238,.62)';g.beginPath();g.arc(c,c,c-2,0,TAU);g.fill();g.fillStyle='#9aa3ad';g.beginPath();g.arc(c,c,c*.3,0,TAU);g.fill();g.fillStyle='#3a3f46';g.beginPath();g.arc(c,c,c*.12,0,TAU);g.fill()});
function cdDisc(){const d=new T.Mesh(new T.CircleGeometry(.75,48),M(0xffffff,.18,.6,{map:cdTex}));d.rotation.x=-Math.PI/2;d.position.y=.02;return grp(d)}
heroOf('pc',g=>{put(g,sheet(5.6,4.2,tex(64,64,(x,w)=>{x.fillStyle='#2b4f8a';x.fillRect(0,0,w,w)}),0,.012),.6,.4,0,false);
 const mon=crtGrp(dosTex,0xc9ced6);put(g,mon,-.4,-1.6,.05);const kb=keyboard(4.0,1.4,0xbfc4cc,0xeceef2,false);put(g,kb,-.2,1.6,-.04);
 const mouse=new T.Mesh(new T.SphereGeometry(.42,24,16),M(0xc9ced6,.4));mouse.scale.set(1,.45,1.5);mouse.position.y=.18;const ms=grp(mouse);put(g,ms,2.6,1.5,.2);
 const fl=c=>grp(box(1.9,.07,1.9,M(c,.45)),topPlane(1.4,1.0,floppyTex,.075));const f1=fl(0x1e2a44);put(g,f1,3.0,-.6,.3);put(g,cdDisc(),3.1,-2.2,.2);
 {const sp=c=>{const s=grp(box(.9,1.5,.9,M(0x2b2f36,.4),.75));const cone=new T.Mesh(new T.CircleGeometry(.32,24),M(0x111,.6));cone.position.set(0,.85,.46);s.add(cone);return s};put(g,sp(),-3.4,-1.7,.25);put(g,sp(),2.6,-1.9,-.3)}put(g,pencil(0x1f4fa8,3),-3.2,2.6,.6);
 return [[mon,0,2.6,0],[kb,0,.3,0],[ms,0,.35,0],[f1,0,.15,0]]});
/* --- HACKER: laptop con terminal, teclado mecánico RGB, lata y placa --- */
const termTex=tex(512,320,(g,w,h)=>{g.fillStyle='#030806';g.fillRect(0,0,w,h);g.font=`18px Consolas,'Courier New',monospace`;
 ['$ whoami','gabriel_solis','$ ls proyectos/','olorosos/  optimizador/  panel-admin/  taller-3d/','$ cat stack.txt','js · rust · python · java · css · html','$ ./portafolio --run','[ok] taller cargado_'].forEach((t,i)=>{g.fillStyle=t[0]==='$'?'#39ff88':'#9fe8c0';g.fillText(t,18,34+i*34)});
 g.fillStyle='rgba(0,0,0,.25)';for(let y=0;y<h;y+=3)g.fillRect(0,y,w,1)});
const canTex=tex(256,128,(g,w,h)=>{g.fillStyle='#0d1a12';g.fillRect(0,0,w,h);g.fillStyle='#39ff88';g.font=`40px ${F.h}`;g.textAlign='center';g.fillText('BYTE',w/4,78);g.fillText('BYTE',w*3/4,78);g.fillRect(0,10,w,6);g.fillRect(0,h-16,w,6)});
heroOf('hacker',g=>{put(g,sheet(6.2,4.4,tex(128,128,(x,w)=>{x.fillStyle='#0b1210';x.fillRect(0,0,w,w);x.strokeStyle='rgba(57,255,136,.25)';for(let i=0;i<=w;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i,w);x.moveTo(0,i);x.lineTo(w,i);x.stroke()}},[3,2]),0,.012),.4,.3,0,false);
 const lap=new T.Group(),lb=box(3.4,.14,2.3,M(0x1a1d1f,.35,.6));lap.add(lb);const lid=new T.Group();lid.position.set(0,.14,-1.13);lid.rotation.x=1.22;
 const lidB=box(3.4,.08,2.2,M(0x1a1d1f,.35,.6),.04);lidB.position.z=-1.1;lid.add(lidB);const sc=new T.Mesh(new T.PlaneGeometry(3.1,1.95),M(0xffffff,.4,0,{map:termTex,emissive:0xffffff,emissiveMap:termTex,emissiveIntensity:1}));sc.rotation.x=-Math.PI/2;sc.position.set(0,.09,-1.1);lid.add(sc);lap.add(lid);
 put(g,lap,-.9,-1.2,.1);const kb=keyboard(3.6,1.25,0x0e0f10,0x222,true);const glow=box(3.7,.04,1.35,M(0x39ff88,.4,0,{emissive:0x39ff88,emissiveIntensity:1.2}),.02);glow.userData.ns=true;kb.add(glow);put(g,kb,-.6,1.7,-.06);
 const can=new T.Group(),cb=new T.Mesh(new T.CylinderGeometry(.42,.42,1.5,28,1,true),M(0xffffff,.35,.4,{map:canTex}));cb.position.y=.75;const ct=new T.Mesh(new T.CylinderGeometry(.4,.42,.06,28),M(0xb9c0c8,.25,.95));ct.position.y=1.52;can.add(cb,ct);put(g,can,2.9,.9);
 const pcb=grp(box(2.2,.08,1.5,M(0x0f3a26,.5)),topPlane(2.2,1.5,pcbTex,.085));const led=new T.Mesh(new T.SphereGeometry(.1,12,8),M(0x39ff88,.3,0,{emissive:0x39ff88,emissiveIntensity:1.2}));led.position.set(.8,.16,.5);pcb.add(led);leds.push(led);put(g,pcb,2.6,-1.6,-.3);
 return [[lap,0,1.6,-.6],[kb,0,.3,0],[can,0,1.6,0],[pcb,0,.2,0]]});

/* --- OESTE: cartel de "Se busca", estrella de sheriff, sombrero, herradura, cactus y lazo --- */
const wantedTex=paper(512,700,'#e6cd98',(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,h*.3,w/2,h/2,h*.75);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(90,50,15,.45)');g.fillStyle=gr;g.fillRect(0,0,w,h);
 g.fillStyle='#3b2314';g.textAlign='center';g.font=`96px ${F.w}`;g.fillText('SE BUSCA',w/2,118);g.fillRect(44,138,w-88,5);g.fillRect(44,148,w-88,2);
 g.strokeStyle='#3b2314';g.lineWidth=6;g.strokeRect(104,176,w-208,270);g.fillStyle='rgba(59,35,20,.1)';g.fillRect(107,179,w-214,264);
 g.fillStyle='#2a170c';g.beginPath();g.moveTo(196,430);g.lineTo(206,236);g.lineTo(246,318);g.lineTo(300,228);g.lineTo(316,322);g.quadraticCurveTo(372,334,404,374);g.lineTo(338,398);g.lineTo(324,430);g.closePath();g.fill();
 g.fillStyle='#e6cd98';g.beginPath();g.arc(300,338,9,0,TAU);g.fill();
 g.fillStyle='#3b2314';g.font=`52px ${F.h}`;g.fillText('GABRIEL SOLÍS',w/2,516);g.font=`24px ${F.m}`;g.fillText('POR ESCRIBIR CÓDIGO DÍA Y NOCHE',w/2,556);
 g.font=`44px ${F.w}`;g.fillStyle='#8e2a1a';g.fillText('RECOMPENSA',w/2,620);g.font=`26px ${F.m}`;g.fillStyle='#3b2314';g.fillText('UN BUEN PROYECTO',w/2,660);
 [[18,18],[w-18,18],[18,h-18],[w-18,h-18]].forEach(([x,y])=>{g.fillStyle='#5a5a5a';g.beginPath();g.arc(x,y,7,0,TAU);g.fill()})});
const bountyTex=paper(256,340,'#e6cd98',(g,w,h)=>{g.fillStyle='#3b2314';g.textAlign='center';g.font=`44px ${F.w}`;g.fillText('SE BUSCA',w/2,56);g.strokeStyle='#3b2314';g.lineWidth=4;g.strokeRect(50,80,w-100,150);g.font=`22px ${F.m}`;g.fillText('$ 500',w/2,270);g.fillText('VIVO',w/2,302)});
function starShape(r,ri=.45){const s=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,q=i%2?r*ri:r,x=Math.cos(a)*q,y=Math.sin(a)*q;i?s.lineTo(x,y):s.moveTo(x,y)}s.closePath();return s}
function sheriffStar(r){const g=new T.Group(),gm=M(0xd9a441,.26,.92);g.add(new T.Mesh(ext(starShape(r),.1,.025),gm));
 for(let i=0;i<5;i++){const a=Math.PI/2+i*TAU/5,b=new T.Mesh(new T.SphereGeometry(r*.13,16,12),gm);b.position.set(Math.cos(a)*r,.08,-Math.sin(a)*r);g.add(b)}
 const c=new T.Mesh(new T.CylinderGeometry(r*.38,r*.38,.05,32),M(0xb98a2e,.32,.9));c.position.y=.15;g.add(c);
 const tx=new T.Mesh(new T.CircleGeometry(r*.34,32),M(0xffffff,.4,.6,{map:tex(128,128,(x,W)=>{x.fillStyle='#b98a2e';x.fillRect(0,0,W,W);x.fillStyle='#4a2c0c';x.font=`26px ${F.w}`;x.textAlign='center';x.textBaseline='middle';x.fillText('SHERIFF',W/2,W/2)})}));tx.rotation.x=-Math.PI/2;tx.position.y=.18;g.add(tx);return g}
function cowHat(col=0x5a3318){const g=new T.Group(),m=M(col,.8);m.userData.pbr='cuero';
 const pr=[[.06,0],[1.18,0],[1.4,.08],[1.52,.26],[1.49,.3],[1.36,.17],[1.14,.07],[.06,.07]].map(([x,y])=>new T.Vector2(x,y));
 const br=new T.Mesh(new T.LatheGeometry(pr,56),M(col,.8,0,{side:T.DoubleSide}));br.scale.z=.82;
 const cr=new T.Mesh(new T.CylinderGeometry(.6,.72,.84,40),m);cr.position.y=.47;cr.scale.z=.84;
 const dn=new T.Mesh(new T.SphereGeometry(.6,40,14,0,TAU,0,Math.PI/2),m);dn.position.y=.88;dn.scale.set(1,.28,.84);
 const cs=new T.Mesh(new T.SphereGeometry(.2,20,12),M(col,.85));cs.position.y=1.02;cs.scale.set(.5,.35,2.2);
 const band=new T.Mesh(new T.CylinderGeometry(.73,.74,.15,40,1,true),M(0x2a1a10,.55,0,{side:T.DoubleSide}));band.position.y=.15;band.scale.z=.84;
 const bk=new T.Mesh(new T.TorusGeometry(.07,.025,8,16),M(0xd9a441,.3,.9));bk.position.set(0,.15,.63);g.add(br,cr,dn,cs,band,bk);return g}
function horseshoe(){const g=new T.Group(),m=M(0x6d6a66,.42,.85),h=new T.Mesh(new T.TorusGeometry(.62,.12,14,48,Math.PI*1.5),m);h.rotation.x=-Math.PI/2;h.rotation.z=Math.PI*.75;h.position.y=.1;h.scale.set(1,1.15,.7);g.add(h);
 for(let i=0;i<6;i++){const a=Math.PI*.85+i*Math.PI*.26,n=new T.Mesh(new T.CylinderGeometry(.035,.035,.05,8),M(0x2a2622,.5));n.position.set(Math.cos(a)*.62,.17,-Math.sin(a)*.71);g.add(n)}return g}
function cactus(h=1.5){const g=new T.Group(),gm=M(0x557f3c,.72),pot=new T.Mesh(new T.CylinderGeometry(.52,.4,.62,32),M(0xb5562a,.78));pot.position.y=.31;
 const rim=new T.Mesh(new T.TorusGeometry(.52,.07,10,32),M(0xa44a22,.78));rim.rotation.x=Math.PI/2;rim.position.y=.62;const soil=new T.Mesh(new T.CircleGeometry(.48,28),M(0x4a2e1a,.95));soil.rotation.x=-Math.PI/2;soil.position.y=.6;g.add(pot,rim,soil);
 const stem=(r,len)=>{const s=new T.Group(),c=new T.Mesh(new T.CylinderGeometry(r,r*1.04,len,16),gm),tp=new T.Mesh(new T.SphereGeometry(r,16,10,0,TAU,0,Math.PI/2),gm);c.position.y=len/2;tp.position.y=len;s.add(c,tp);return s};
 const b=stem(.27,h);b.position.y=.6;g.add(b);
 [[-1,.55,.55],[1,.85,.45]].forEach(([s,y,len])=>{const a=new T.Group(),hz=new T.Mesh(new T.CylinderGeometry(.13,.13,.36,12),gm);hz.rotation.z=Math.PI/2;hz.position.x=s*.18;const up=stem(.14,len);up.position.set(s*.36,0,0);a.add(hz,up);a.position.y=.6+y;g.add(a)});
 const fl=new T.Mesh(new T.SphereGeometry(.09,12,8),M(0xe94a7a,.5));fl.position.y=.6+h+.24;fl.scale.y=.6;g.add(fl);return g}
function lasso(){const g=new T.Group(),m=M(0xc9a36a,.9);for(let i=0;i<4;i++){const r=new T.Mesh(new T.TorusGeometry(.62-i*.04,.045,8,40),m);r.rotation.x=Math.PI/2+rnd(-.08,.08);r.position.y=.05+i*.07;g.add(r)}
 const tl=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(.6,.08,0),new T.Vector3(1.1,.05,.4),new T.Vector3(1.4,.05,1.0)]),24,.045,6),m);g.add(tl);return g}
const cowhideTex=tex(256,256,(g,w)=>{g.fillStyle='#f1ebe0';g.fillRect(0,0,w,w);g.fillStyle='#3a2416';for(let i=0;i<9;i++){g.beginPath();const x=rnd(0,w),y=rnd(0,w),r=rnd(20,50);for(let k=0;k<12;k++){const a=k/12*TAU,q=r*(.6+Math.random()*.5);k?g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q):g.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}noise(g,w,w,3000,.06)});
heroOf('oeste',g=>{put(g,sheet(6.4,4.8,cowhideTex,0,.012),.5,.2,.05,false);
 const pst=put(g,sheet(3.3,4.5,wantedTex,.05,.03),-.9,-.2,.06);
 const hat=put(g,cowHat(),2.1,.9,-.5);const star=put(g,sheriffStar(.72),.6,2.7,.25);
 const cac=put(g,cactus(1.5),3.4,-2.1);put(g,horseshoe(),-3.0,2.6,.4);put(g,lasso(),-3.3,-2.4,.2);
 return [[pst,0,.2,-1.3],[star,0,.35,0],[hat,0,1.2,0],[cac,0,2.3,0]]});

/* --- mesas de cada mundo --- */
const DESKS={kraft:deskTex,
 cine:tex(512,512,(g,w,h)=>{g.fillStyle='#4a0c12';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=64){const o=(y/64)%2?32:0;g.strokeStyle='rgba(230,180,80,.16)';g.lineWidth=2;g.beginPath();g.moveTo(x+o+32,y);g.lineTo(x+o+64,y+32);g.lineTo(x+o+32,y+64);g.lineTo(x+o,y+32);g.closePath();g.stroke();g.fillStyle='rgba(230,180,80,.12)';g.beginPath();g.arc(x+o+32,y+32,4,0,TAU);g.fill()}noise(g,w,h,14000,.08)},[18,12]),
 pc:tex(512,512,(g,w,h)=>{g.fillStyle='#d8d5cd';g.fillRect(0,0,w,h);noise(g,w,h,30000,.07);g.fillStyle='rgba(0,0,0,.06)';for(let i=0;i<900;i++)g.fillRect(Math.random()*w,Math.random()*h,2,1)},[18,12]),
 hacker:tex(512,512,(g,w,h)=>{g.fillStyle='#070b0a';g.fillRect(0,0,w,h);g.strokeStyle='rgba(57,255,136,.07)';g.lineWidth=1;for(let i=0;i<=w;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.moveTo(0,i);g.lineTo(w,i);g.stroke()}noise(g,w,h,9000,.05)},[18,12]),
 oeste:tex(512,512,(g,w,h)=>{const cs=['#8a5530','#7b4a28','#94603a','#80502c'];for(let i=0;i<8;i++){g.fillStyle=cs[i%4];g.fillRect(0,i*64,w,64);for(let k=0;k<34;k++){g.strokeStyle=`rgba(45,22,8,${.08+Math.random()*.14})`;g.lineWidth=1+Math.random()*1.4;const y=i*64+Math.random()*64;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+rnd(-6,6),w*.65,y+rnd(-6,6),w,y+rnd(-4,4));g.stroke()}
  g.fillStyle='rgba(25,12,4,.6)';g.fillRect(0,i*64,w,3);g.fillStyle='rgba(255,220,170,.08)';g.fillRect(0,i*64+3,w,2);[(i*97)%w*.4+20,(i*61)%w*.4+w*.55].forEach(x=>{g.fillStyle='#2a1a10';g.beginPath();g.arc(x,i*64+32,4,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.arc(x-1,i*64+31,1.5,0,TAU);g.fill()})}noise(g,w,h,16000,.07)},[10,10])};
const RIMU={uRimC:{value:new T.Color(0xffd9a8)},uRimK:{value:.28}},RIMK={kraft:.26,cine:.38,pc:.2,hacker:.55,oeste:.36};
const RIM={kraft:[0xffd9a8,.3],cine:[0xff6a4a,.5],pc:[0xbfd8ff,.38],hacker:[0x39ff88,.6],oeste:[0xffa04a,.55]};
const LOOK={kraft:{lamp:0xfff2e2,dust:0xffd9a0},cine:{lamp:0xfff1dc,li:4.4,hemi:.26,sky:0xffd9a8,gnd:0x2a0508,dust:0xffcf6a},pc:{lamp:0xffffff,li:1.8,hemi:.56,sky:0xffffff,gnd:0x8a8a80,dust:0xffffff},hacker:{lamp:0xe6fff0,li:3.6,hemi:.22,sky:0x99ffcc,gnd:0x001a0d,dust:0x39ff88},oeste:{lamp:0xfff0d8,li:2.2,hemi:.34,sky:0xffc890,gnd:0x3a1c0a,dust:0xffc080}};
G.worldName='';
function worldFromBody(){const m=(document.body.className.match(/theme-(\w+)/)||[])[1];return HEROES[m]?m:'kraft'}


/* --- 01 · Proyectos: cada tarjeta tiene su objeto --- */
const PR=cluster(28,-5);
const phone=put(PR,grp(box(1.7,.16,3.3,dark),topPlane(1.5,3.05,shopTex,.165,true)),0,0,-.25);phone.userData.key='rack';
put(PR,sheet(1.35,2.5,receiptTex,.05),2.1,.6,.3);
shot('#projects .pc.shopc',phone,{az:.5,el:.95,d:6.2});
const PO=cluster(18,1);
const chip=grp(box(1.6,.2,1.6,dark),topPlane(1.2,1.2,tex(128,128,(g,w)=>{g.fillStyle='#24211d';g.fillRect(0,0,w,w);g.fillStyle='#d9cfa8';g.font=`20px ${F.m}`;g.textAlign='center';g.fillText('RUST',w/2,54);g.fillText('OPT v0.3',w/2,84)}),.205));
for(let i=0;i<7;i++)[[-.86,1],[.86,1],[-.86,0],[.86,0]].forEach(([o,ax])=>{const p=box(ax?.18:.08,.05,ax?.08:.18,brass,.06);p.position[ax?'x':'z']=o;p.position[ax?'z':'x']=-.6+i*.2;chip.add(p)});
put(PO,chip,0,0,.35).userData.key='opt';put(PO,nut(.3),1.6,.9,.5);put(PO,gear(.7,10),-1.5,-.6);
shot('#projects .pc.opt',chip,{az:-.45,el:.9,d:5.4});
/* agenda de citas: un calendario de mesa de hojas arrancables y un celular con el chat del bot */
const PG=cluster(36,-11);
const calTex=tex(256,300,(g,w,h)=>{g.fillStyle='#fbf7ee';g.fillRect(0,0,w,h);g.fillStyle='#b3261e';g.fillRect(0,0,w,70);g.fillStyle='#fff';g.font=`700 34px ${F.d}`;g.textAlign='center';g.fillText('JUEVES',w/2,48);
 g.fillStyle='#1d1a17';g.font=`700 130px ${F.h}`;g.fillText('12',w/2,200);g.font=`24px ${F.m}`;g.fillStyle='#0f766e';g.fillText('10:30 · CITA',w/2,250);g.fillStyle='#8a8170';g.font=`18px ${F.m}`;g.fillText('NOVIEMBRE',w/2,282)});
const waTex=tex(256,480,(g,w,h)=>{g.fillStyle='#efeae2';g.fillRect(0,0,w,h);g.fillStyle='#0f766e';g.fillRect(0,0,w,64);g.fillStyle='#5eead4';g.beginPath();g.arc(34,32,18,0,TAU);g.fill();g.fillStyle='#fff';g.font=`600 20px ${F.d}`;g.fillText('Mi Negocio',62,30);g.font=`14px ${F.d}`;g.fillStyle='#ccfbf1';g.fillText('bot de citas',62,50);
 const bub=(x,y,bw,bh,c)=>{g.fillStyle=c;g.beginPath();g.roundRect?g.roundRect(x,y,bw,bh,10):g.rect(x,y,bw,bh);g.fill()};
 bub(150,84,90,34,'#d9fdd3');bub(14,130,200,96,'#fff');bub(190,238,50,34,'#d9fdd3');bub(14,284,190,70,'#fff');bub(14,366,210,62,'#fff');
 g.fillStyle='#111b21';g.font=`16px ${F.d}`;g.fillText('Hola',166,107);['1. Agendar cita','2. Ver mis citas','3. Cancelar'].forEach((x,i)=>g.fillText(x,26,160+i*24));g.fillText('1',210,261);g.fillText('9:00 · 10:30',26,312);g.fillText('3:00 p. m.',26,336);
 g.fillStyle='#0f766e';g.font=`700 17px ${F.d}`;g.fillText('✓ ¡Cita agendada!',26,394);g.fillStyle='#1a56c4';g.font=`14px ${F.d}`;g.fillText('Google Calendar',26,416)});
const calBlk=new T.Group();
{const base=box(1.9,.5,1.5,M(0x2a2622,.5,.2));calBlk.add(base);
 const pad=new T.Group();pad.position.set(0,.5,-.05);pad.rotation.x=-.42;const pg=box(1.7,1.95,.14,M(0xfbf7ee,.8),.98);pad.add(pg);
 const face=new T.Mesh(new T.PlaneGeometry(1.6,1.85),M(0xffffff,.8,0,{map:calTex}));face.position.set(0,.98,.075);pad.add(face);
 [-.5,0,.5].forEach(x=>{const r=new T.Mesh(new T.TorusGeometry(.08,.022,8,16),brass);r.position.set(x,1.95,0);r.rotation.y=Math.PI/2;pad.add(r)});calBlk.add(pad)}
put(PG,calBlk,0,0,.3).userData.key='agenda';
const waPh=grp(box(1.15,.12,2.2,dark),topPlane(1.0,1.95,waTex,.125,true));put(PG,waPh,2.1,.7,-.35);
put(PG,pencil(0xb3261e,2.2),-1.8,1.1,.9);
shot('#projects .pc.agd',calBlk,{az:.4,el:.78,d:6.2,fy:.7});
/* Tk Play: un tocadiscos vintage con su disco girando y unos audífonos */
const PTK=cluster(23,10);
const tkCyl=(rt,rb,h,mat,y=h/2,seg=24)=>{const m=new T.Mesh(new T.CylinderGeometry(rt,rb,h,seg),mat);m.position.y=y;return m};
const tkLbl=tex(128,128,(g,w)=>{g.fillStyle='#e0644a';g.beginPath();g.arc(64,64,62,0,TAU);g.fill();g.fillStyle='#fbf1e2';g.font=`22px ${F.h}`;g.textAlign='center';g.fillText('TK',64,58);g.font=`14px ${F.m}`;g.fillText('PLAY',64,80);g.fillStyle='#111';g.beginPath();g.arc(64,64,5,0,TAU);g.fill()});
const tt=new T.Group();
{const wd=M(0x5a351b,.55),gd=M(0xd9a441,.28,.9);tt.add(box(3.4,.45,2.7,wd));const top=box(3.3,.04,2.6,M(0x2a1a10,.6),.47);tt.add(top);
 const pl=new T.Group();pl.position.set(-.45,.5,0);const pt=new T.Mesh(new T.CylinderGeometry(1.12,1.12,.06,48),M(0x9aa0a6,.3,.8));pl.add(pt);
 const rec=new T.Mesh(new T.CylinderGeometry(1.05,1.05,.04,48),M(0x0c0c0c,.25,.2));rec.position.y=.05;const lb=new T.Mesh(new T.CircleGeometry(.36,32),M(0xffffff,.6,0,{map:tkLbl}));lb.rotation.x=-Math.PI/2;lb.position.y=.075;
 for(let r=.5;r<1.02;r+=.09){const gr=new T.Mesh(new T.RingGeometry(r,r+.01,48),new T.MeshBasicMaterial({color:0x2a2a2a,side:T.DoubleSide}));gr.rotation.x=-Math.PI/2;gr.position.y=.072;pl.add(gr)}
 pl.add(rec,lb);tt.add(pl);tt.userData.spin=pl;
 const arm=new T.Group();arm.position.set(1.25,.5,-.85);arm.add(tkCyl(.16,.18,.2,gd,.1,20));const ar=tkCyl(.04,.04,1.6,gd,0,10);ar.rotation.x=Math.PI/2;ar.rotation.z=.35;ar.position.set(-.25,.22,.7);arm.add(ar);
 const hd=box(.18,.08,.3,M(0x111,.4),.18);hd.position.set(-.55,.04,1.45);arm.add(hd);tt.add(arm);
 [[1.2,.25],[1.2,.75]].forEach(([x,z])=>{const k=tkCyl(.13,.13,.12,M(0xe9dcc0,.4),.52,16);k.position.set(x,0,z);tt.add(k)});
 const led=new T.Mesh(new T.SphereGeometry(.05,10,8),M(0xe0644a,.3,0,{emissive:0xe0644a,emissiveIntensity:1.6}));led.position.set(1.45,.5,1.15);led.userData.ns=true;tt.add(led);leds.push(led)}
put(PTK,tt,0,0,.25).userData.key='tk';spinners.push([tt,2.2]);
{const hp=new T.Group(),bk=M(0x1a110c,.5);const band=new T.Mesh(new T.TorusGeometry(.7,.07,10,36,Math.PI),bk);band.rotation.x=-Math.PI/2;band.position.y=.08;hp.add(band);
 [-.7,.7].forEach(x=>{const c=tkCyl(.3,.3,.24,M(0xe0644a,.45),.12,24);c.position.x=x;hp.add(c);const pd=tkCyl(.24,.24,.06,M(0x2a1a10,.8),.27,24);pd.position.x=x;hp.add(pd)});put(PTK,hp,2.6,1.4,-.6)}
shot('#projects .pc.tk',tt,{az:.45,el:.82,d:6.4,fy:.4});
/* Triki Radar: una pantalla de radar con su barrido y las bases de una licitación bajo la lupa */
const PRD=cluster(13,8);
const scopeTex=tex(256,256,(g,w)=>{g.fillStyle='#04160d';g.fillRect(0,0,w,w);g.strokeStyle='rgba(80,255,160,.45)';g.lineWidth=2;[38,76,114].forEach(r=>{g.beginPath();g.arc(w/2,w/2,r,0,TAU);g.stroke()});
 g.strokeStyle='rgba(80,255,160,.25)';g.beginPath();g.moveTo(w/2,6);g.lineTo(w/2,w-6);g.moveTo(6,w/2);g.lineTo(w-6,w/2);g.stroke();
 [[172,88,6],[98,150,5],[152,188,4],[78,72,4],[190,150,3]].forEach(([x,y,r])=>{g.fillStyle='rgba(157,255,200,.35)';g.beginPath();g.arc(x,y,r*2.4,0,TAU);g.fill();g.fillStyle='#b8ffd8';g.beginPath();g.arc(x,y,r,0,TAU);g.fill()})});
const basesTex=paper(300,420,'#fbfaf6',(g,w,h)=>{g.fillStyle='#2b2b2b';g.font=`22px ${F.m}`;g.fillText('BASES DE LICITACIÓN',24,44);g.font=`15px ${F.m}`;g.fillStyle='#666';g.fillText('NOG 3261···· · pág. 4',24,70);
 for(let i=0;i<13;i++){const y=100+i*22,ww=rnd(160,250);if(i===3||i===7||i===10){g.fillStyle='rgba(232,97,58,.28)';g.fillRect(20,y-12,ww+8,18)}g.fillStyle='#bdbab2';g.fillRect(24,y-6,ww,6)}
 g.fillStyle='#1f6b3c';g.font=`700 18px ${F.d}`;g.fillText('✓ Leído por la IA',24,h-28)});
const radar=new T.Group();
{radar.add(box(2.6,.5,2.6,M(0x2a2622,.5,.3)));const bz=new T.Mesh(new T.CylinderGeometry(1.15,1.2,.16,48),M(0xb9bec4,.3,.85));bz.position.y=.58;radar.add(bz);
 const sc=new T.Mesh(new T.CircleGeometry(1.02,48),M(0xffffff,.4,0,{map:scopeTex,emissive:0xffffff,emissiveMap:scopeTex,emissiveIntensity:.9}));sc.rotation.x=-Math.PI/2;sc.position.y=.665;sc.userData.ns=true;radar.add(sc);
 const sw=new T.Group();sw.position.y=.672;const wd=new T.Mesh(new T.CircleGeometry(1.0,32,0,.75),new T.MeshBasicMaterial({color:0x5dffa8,transparent:true,opacity:.32,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));wd.rotation.x=-Math.PI/2;wd.userData.ns=true;sw.add(wd);radar.add(sw);radar.userData.spin=sw;
 [-.7,.7].forEach(x=>{const k=new T.Mesh(new T.CylinderGeometry(.13,.14,.12,20),M(0x111,.4));k.rotation.x=Math.PI/2;k.position.set(x,.28,1.32);radar.add(k)});
 const led=new T.Mesh(new T.SphereGeometry(.06,10,8),M(0xe8613a,.3,0,{emissive:0xe8613a,emissiveIntensity:1.4}));led.position.set(0,.3,1.31);led.userData.ns=true;radar.add(led);leds.push(led)}
put(PRD,radar,0,0,.2).userData.key='radar';spinners.push([radar,1.4]);
put(PRD,sheet(1.9,2.6,basesTex,.06,.03),2.4,.5,-.3);
{const lp=new T.Group(),rm=new T.Mesh(new T.TorusGeometry(.42,.06,12,32),M(0x2a2622,.4,.4));rm.rotation.x=Math.PI/2;rm.position.y=.12;const gl=new T.Mesh(new T.CircleGeometry(.4,28),M(0xdff4ff,.05,0,{transparent:true,opacity:.25}));gl.rotation.x=-Math.PI/2;gl.position.y=.12;gl.userData.ns=true;
 const hd=new T.Mesh(new T.CylinderGeometry(.07,.08,.8,12),M(0x6b4224,.6));hd.rotation.z=Math.PI/2;hd.position.set(.82,.1,0);lp.add(rm,gl,hd);put(PRD,lp,2.3,.1,.6)}
shot('#projects',radar,{az:-.4,el:.85,d:6.2,fy:.5});shot('#projects .pc.rad',radar,{az:-.4,el:.85,d:6.2,fy:.5});
const PA=cluster(32,-3);
const adminTex=tex(512,320,(g,w,h)=>{g.fillStyle='#f6f5f2';g.fillRect(0,0,w,h);g.fillStyle='#1d1a17';g.fillRect(0,0,120,h);g.fillStyle='#d9cfa8';g.font=`20px ${F.m}`;['Productos','Fotos','Marcas','Pedidos'].forEach((t,i)=>g.fillText(t,14,48+i*40));
 g.fillStyle='#111';g.font=`700 24px ${F.d}`;g.fillText('Panel de administración',140,40);
 for(let r=0;r<5;r++){g.fillStyle=r%2?'#ecebe7':'#fff';g.fillRect(140,64+r*46,w-160,42);g.fillStyle='#bbb';g.fillRect(150,72+r*46,26,26);g.fillStyle='#333';g.font=`17px ${F.d}`;g.fillText(['Nautica · XL','Polo · M','Nike · L','Puma · S','Adidas · M'][r],188,92+r*46);g.fillStyle='#25a35a';g.fillText('Q '+[85,90,95,80,88][r],w-90,92+r*46)}});
const laptop=new T.Group(),lb=box(3.2,.14,2.2,M(0xb9bec4,.32,.6));laptop.add(lb);
const lid=new T.Group();lid.position.set(0,.14,-1.08);lid.rotation.x=1.22;const lidB=box(3.2,.08,2.1,M(0xb9bec4,.32,.6),.04);lidB.position.z=-1.05;lid.add(lidB);
const scr=new T.Mesh(new T.PlaneGeometry(2.9,1.8),M(0xffffff,.4,0,{map:adminTex,emissive:0xffffff,emissiveMap:adminTex,emissiveIntensity:.8}));scr.rotation.x=-Math.PI/2;scr.position.set(0,.09,-1.05);lid.add(scr);laptop.add(lid);
put(PA,laptop,0,0,.25).userData.key='admin';
shot('#projects .pc.shopc .prj-mas',laptop,{az:.35,el:.62,d:6.8,fy:.8});
const PB=cluster(40,3);
const mini=new T.Group(),blk=M(0x2a2622,.4,.3);
{const base=new T.Mesh(new T.CylinderGeometry(.75,.85,.18,32),blk);base.position.y=.09;mini.add(base);
 const a1=new T.Mesh(new T.CylinderGeometry(.06,.06,1.9,12),brass);a1.position.set(.25,1.0,0);a1.rotation.z=-.3;mini.add(a1);
 const a2=new T.Mesh(new T.CylinderGeometry(.06,.06,1.6,12),brass);a2.position.set(.15,2.35,0);a2.rotation.z=1.05;mini.add(a2);
 const head=new T.Group();head.position.set(-.55,2.55,0);head.rotation.z=.5;
 const shade=new T.Mesh(new T.ConeGeometry(.55,.75,32,1,true),M(0x9c4a1a,.45,.2,{side:T.DoubleSide}));shade.position.y=-.2;head.add(shade);
 const bulb=new T.Mesh(new T.SphereGeometry(.2,16,12),M(0xfff1cf,.2,0,{emissive:0xffd79a,emissiveIntensity:1.4}));bulb.position.y=-.42;bulb.userData.ns=true;head.add(bulb);mini.add(head)}
put(PB,mini,0,0,.4).userData.key='site';put(PB,sheet(2.4,1.7,gacetaTex,.06,.03),1.6,1.2,-.3);
shot('#projects .pc.pjc',mini,{az:-.35,el:.55,d:6.6,fy:1.2});

/* --- 02 · Servicios: notas adhesivas --- */
const SV=cluster(46,-3);
[['#f7e27a','Web','landing'],['#f6a5b8','WhatsApp','pedidos'],['#a8e0c2','Panel','admin']].forEach(([c,t,u],i)=>put(SV,sheet(1.9,1.9,sticky(c,t,u),.04),-1.9+i*1.9,(i%2)*.8-.4,rnd(-.25,.25)));
put(SV,pencil(0x3f6f8f,3.4),.2,1.9,-.15);
shot('#servicios',SV,{az:.25,el:1.0,d:7.4,fy:0});
/* --- 03 · Sobre mí: café y lápiz --- */
const AB=cluster(57,3);
put(AB,mug(),0,0);put(AB,pencil(0x3f6f8f,3.4),-2.3,.8,-.5);put(AB,sheet(2.2,2.9,gacetaTex,.08,.03),1.9,-.5,-.3);
shot('#about',AB,{az:-.4,el:.75,d:6.4,fy:.7});
/* --- 04 · Stack: teclas --- */
const SK=cluster(65,-3);
['JS','RS','PY','JV','</>','CSS'].forEach((t,i)=>{const k=grp(box(.95,.42,.95,M(0xe8e1d2,.5)));k.add(topPlane(.8,.8,keyTex(t),.425));put(SK,k,-1.4+(i%3)*1.35,-.7+(i/3|0)*1.4+(i%2)*.2,rnd(-.3,.3))});
shot('#skills',SK,{az:.35,el:.85,d:6.6,fy:.2});
/* --- 05 · Trayectoria: llave y tuercas --- */
const EX=cluster(71,3);
put(EX,wrench(),0,0,.5);put(EX,nut(),-2.1,1,.2);put(EX,nut(.3),2.3,1.1,.9);put(EX,gear(1.1,12),1.6,-1.4);
shot('#experiencia',EX,{az:-.3,el:.9,d:7.2,fy:0});
/* --- 06 · Formación: libreta USAC, certificado y sello de cera --- */
const FO=cluster(77,-3);
put(FO,grp(box(3.0,.22,3.9,M(0x1f3a5f,.6)),topPlane(3.0,3.9,noteTex,.225)),-1.2,0,-.12);
put(FO,sheet(3.8,2.75,certTex,.06),2.3,.6,.18);const seal=grp(new T.Mesh(new T.CylinderGeometry(.42,.45,.12,28),M(0x9e1b1b,.38)));seal.children[0].position.y=.08;put(FO,seal,3.4,1.4);
shot('#formacion',FO,{az:.3,el:.95,d:8,fy:0});
/* --- 07 · Orden de trabajo: sello de goma --- */
const OR=cluster(51,3);
/* sello de goma: mango torneado (perfil con anillos), virola metálica, base de madera y etiqueta "APROBADO" */
{const st=new T.Group(),wood=M(0x8a5a2b,.55),ink=M(0x9e1b1b,.5);
 const prof=[[0,0],[.2,0],[.2,.06],[.15,.1],[.14,.34],[.17,.38],[.17,.42],[.13,.47],[.16,.6],[.3,.72],[.4,.84],[.41,.92],[.36,1.0],[.2,1.06],[0,1.08]].map(([x,y])=>new T.Vector2(x,y));
 const hd=new T.Mesh(new T.LatheGeometry(prof,32),wood);hd.position.y=.52;
 const fer=new T.Mesh(new T.CylinderGeometry(.235,.235,.1,32),steel);fer.position.y=.55;
 const lab=new T.Mesh(new T.PlaneGeometry(1.1,.62),M(0xffffff,.8,0,{map:tex(256,140,(g,w,h)=>{g.fillStyle='#f3e6c9';g.fillRect(0,0,w,h);g.strokeStyle='#9e1b1b';g.lineWidth=6;g.strokeRect(10,10,w-20,h-20);g.fillStyle='#9e1b1b';g.font=`34px ${F.m}`;g.textAlign='center';g.textBaseline='middle';g.fillText('APROBADO',w/2,h/2+2)})}));lab.rotation.x=-Math.PI/2;lab.position.y=.525;
 st.add(box(1.5,.32,1.0,wood,.36),box(1.4,.12,.9,ink,.08),fer,hd,lab);put(OR,st,.6,-.3,.4)}
put(OR,grp(box(2.0,.16,1.3,dark),topPlane(1.8,1.1,tex(64,64,(g,w)=>{g.fillStyle='#6e1712';g.fillRect(0,0,w,w);noise(g,w,w,600,.2)}),.165)),1.9,-1.7,-.2);
put(OR,sheet(1.35,2.5,receiptTex,.05),2.7,1.1,-.2);
shot('#orden',OR,{az:-.35,el:.8,d:6.6,fy:.5});
/* --- ★ Extras: GS-OS (monitor), Galería (disquete), Estado (placa) --- */
const XO=cluster(85,-3);
const cardTex=tex(512,292,(g,w,h)=>{g.fillStyle='#efe4cc';g.fillRect(0,0,w,h);noise(g,w,h,4000,.05);g.fillStyle='#2a1c0f';g.font=`44px ${F.h}`;g.fillText('Gabriel Solís',34,150);
 g.font=`20px ${F.d}`;g.fillStyle='#5a4530';g.fillText('Desarrollador web · USAC',36,188);g.strokeStyle='#9c4a1a';g.lineWidth=5;g.beginPath();g.arc(w-70,64,38,0,TAU);g.stroke();g.fillStyle='#9c4a1a';g.font=`28px ${F.h}`;g.textAlign='center';g.fillText('GS',w-70,74)});
{const st=grp(box(3.0,.2,1.72,M(0xe9ddc3,.85),.1),topPlane(3.0,1.72,cardTex,.205));put(XO,st,0,0,.1)}
put(XO,sheet(3.0,1.72,cardTex,.02,.03),2.6,1.6,-.5);
shot('#tarjeta',XO,{az:.25,el:.95,d:6.4,fy:0});
const XS=cluster(93,-3);
{const b=grp(box(3.2,.1,2.2,M(0x1d5a3a,.5)),topPlane(3.2,2.2,pcbTex,.105));[[-.7,.1],[.6,-.4]].forEach(([x,z])=>{const c=box(.7,.14,.5,dark,.17);c.position.x=x;c.position.z=z;b.add(c)});
 const led=new T.Mesh(new T.SphereGeometry(.13,16,12),M(0xff3b2f,.3,0,{emissive:0xff2a1a,emissiveIntensity:1}));led.position.set(1.2,.2,.6);b.add(led);leds.push(led);put(XS,b,0,0,-.15)}
shot('#status',XS,{az:.3,el:.9,d:6,fy:0});
/* --- Contacto: el sobre --- */
const CT=cluster(102,3);
put(CT,sheet(3.6,2.4,envTex,.03),0,0,-.12);put(CT,pencil(),-.6,1.7,.4);
shot('#contact',CT,{az:-.2,el:1.0,d:6.4,fy:0});
/* --- Final: la cámara se aleja y se ve todo el taller --- */
shot('#final',null,{f:new T.Vector3(48,0,0),az:-1.05,el:.66,d:96,fy:0,cen:1});
export { AB, CT, DESKS, EX, FO, HEROES, LOOK, OR, PA, PB, PO, PR, RIM, RIMK, RIMU, SK, SV, XO, XS, adminTex, bountyTex, box, cactus, canTex, cardTex, cdDisc, certTex, clapTex, cluster, crtGrp, envTex, floppyTex, gacetaTex, horseshoe, keyTex, keyboard, lasso, leds, mug, needles, pcbTex, pencil, put, rbox, receiptTex, sheet, sheriffStar, shopTex, shot, shots, spinners, stripeTex, termTex, ticketTex, tools, topPlane, world, worldFromBody };
