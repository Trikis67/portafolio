/* El guardián (mascota 3D) y su armario */
import { G } from './estado.js';
import { C, S, T, TAU, luzLegada, still } from './01-escena.js';
import { F, M, MICRO, noise, rnd, tex } from './02-materiales.js';
import { HEROES, cluster, put, rbox, sheet, sheriffStar, shot, world } from './04-objetos.js';
import { CHAP, DECO, VAR, lbl } from './05-mundos.js';
/* ---------- EL GUARDIÁN DEL TALLER: el perro del logo en 3D. Sigue el cursor, acompaña cada capítulo y se viste según el mundo ---------- */
G.mBlob=null;const MH=cluster(60,-11);
const RUGS={kraft:tex(256,256,(g,w)=>{g.fillStyle='#8e2a1a';g.fillRect(0,0,w,w);g.strokeStyle='#e6c38a';g.lineWidth=8;g.strokeRect(14,14,w-28,w-28);for(let i=0;i<w;i+=16){g.fillStyle=(i/16)%2?'#6e1e12':'#a8392a';g.fillRect(28,i,w-56,8)}noise(g,w,w,3000,.1)}),
 cine:tex(256,256,(g,w)=>{g.fillStyle='#7a0f18';g.fillRect(0,0,w,w);g.strokeStyle='#e6b450';g.lineWidth=6;g.strokeRect(10,10,w-20,w-20);noise(g,w,w,4000,.12)}),
 pc:tex(256,256,(g,w)=>{g.fillStyle='#2b4f8a';g.fillRect(0,0,w,w);g.fillStyle='#fff';g.font='bold 26px Tahoma';g.textAlign='center';g.fillText('MOUSE PAD',w/2,w-24);noise(g,w,w,2000,.06)}),
 oeste:tex(256,256,(g,w)=>{g.fillStyle='#f1ebe0';g.fillRect(0,0,w,w);g.fillStyle='#3a2416';for(let i=0;i<8;i++){g.beginPath();const x=rnd(0,w),y=rnd(0,w),r=rnd(22,46);for(let k=0;k<12;k++){const a=k/12*TAU,q=r*(.6+Math.random()*.5);k?g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q):g.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}g.strokeStyle='#8e2a1a';g.lineWidth=8;g.strokeRect(6,6,w-12,w-12)}),
 hacker:tex(256,256,(g,w)=>{g.fillStyle='#050a08';g.fillRect(0,0,w,w);g.strokeStyle='#39ff88';g.lineWidth=4;g.strokeRect(10,10,w-20,w-20);g.strokeStyle='rgba(57,255,136,.25)';g.lineWidth=1;for(let i=20;i<w;i+=20){g.beginPath();g.moveTo(i,10);g.lineTo(i,w-10);g.stroke()}})};
const rug=new T.Mesh(new T.CircleGeometry(1.7,40),M(0xffffff,.9,0,{map:RUGS.kraft}));rug.rotation.x=-Math.PI/2;rug.position.y=.02;rug.receiveShadow=true;MH.add(rug);
put(MH,sheet(1.6,1.0,lbl('GUARDIÁN','#f3e6c8','#2a1c0f',`34px ${F.h}`,256,160),.03,.03),2.4,1.6,-.4,false);
const MHHOME=new T.Vector3();MH.getWorldPosition(MHHOME);
const MASC=new T.Group(),mBody=new T.Group();MASC.add(mBody);world.add(MASC);
const fur=new T.MeshStandardMaterial({color:0x110c09,roughness:.6,envMapIntensity:.3,bumpMap:MICRO,bumpScale:.012}),tan=new T.MeshStandardMaterial({color:0xb67f45,roughness:.7,envMapIntensity:.32,bumpMap:MICRO,bumpScale:.01});
const fm=(geo,mat,x,y,z)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m};
/* el perro del logo (negro y canela, orejas altas): formas suaves y redondas, sin cajas */
const bl=(r,mat,x,y,z,sx=1,sy=1,sz=1,ws=28,hs=20)=>{const m=fm(new T.SphereGeometry(r,ws,hs),mat,x,y,z);m.scale.set(sx,sy,sz);return m};
const nose=new T.MeshStandardMaterial({color:0x0b0908,roughness:.22,metalness:0,envMapIntensity:.8});
{/* torso sentado: un perfil girado (como un jarrón) inclinado hacia atrás, con cadera y muslos marcados */
 const tp=[[0,0],[.42,.04],[.6,.22],[.62,.48],[.56,.78],[.46,1.04],[.36,1.24],[.2,1.34],[0,1.36]].map(([x,y])=>new T.Vector2(x,y));
 const tor=fm(new T.LatheGeometry(tp,32),fur,0,.18,-.3);tor.rotation.x=.34;tor.scale.set(1,1,.86);mBody.add(tor);
 mBody.add(bl(.55,fur,0,.42,-.46,1.12,.8,1.08));
 [-1,1].forEach(s=>{
  mBody.add(bl(.36,fur,s*.4,.4,-.32,.66,1.02,1.22));            /* muslo trasero */
  mBody.add(bl(.13,fur,s*.46,.14,-.02,.7,.9,1.5));               /* corvejón */
  mBody.add(bl(.13,tan,s*.44,.06,.16,.95,.5,1.45));              /* pata trasera */
  /* pata delantera: brazo negro, media canela y pie con dedos */
  const lg=fm(new T.CylinderGeometry(.085,.11,.72,20),fur,s*.22,.62,.33);lg.rotation.x=-.06;mBody.add(lg);
  mBody.add(bl(.13,fur,s*.22,.98,.31,1,1.1,1));                  /* hombro */
  mBody.add(fm(new T.CylinderGeometry(.088,.094,.24,20),tan,s*.22,.2,.36));
  mBody.add(bl(.115,tan,s*.22,.07,.43,1,.5,1.3));
  [-.055,0,.055].forEach(dx=>mBody.add(bl(.04,tan,s*.22+dx,.05,.55,1,.75,1.1,12,10)))});
 mBody.add(bl(.32,tan,0,.92,.34,1,1.3,.55));                     /* pecho canela */
 mBody.add(bl(.38,fur,0,1.12,.22,1,1.1,.85));                     /* pecho alto negro */
 const neck=fm(new T.CylinderGeometry(.27,.38,.64,24),fur,0,1.36,.2);neck.rotation.x=.32;mBody.add(neck)}
/* cola: una curva de esferas que se adelgaza, con la punta canela */
const tailG=new T.Group();tailG.position.set(0,.36,-1.0);tailG.rotation.x=-1.05;
[[.13,.08,0],[.12,.24,.02],[.105,.4,.05],[.09,.55,.09],[.075,.68,.14]].forEach(([r,y,z],i)=>tailG.add(bl(r,i===4?tan:fur,0,y,z,1,1.25,1,18,14)));mBody.add(tailG);
const headG=new T.Group();headG.position.set(0,1.62,.38);mBody.add(headG);
{/* cabeza: cráneo, hocico largo y afinado, mandíbula canela, mejillas y cejas canela, nariz brillante */
 headG.add(bl(.44,fur,0,.28,-.02,1.04,.92,1.1));
 headG.add(bl(.3,fur,0,.3,.24,1,.78,1));                           /* frente que baja al hocico */
 const mz=fm(new T.CylinderGeometry(.12,.22,.62,24),fur,0,.16,.52);mz.rotation.x=Math.PI/2;mz.scale.set(1.05,1,.82);headG.add(mz);
 headG.add(bl(.12,fur,0,.17,.82,1,.82,.8));                        /* punta redonda */
 const jw=fm(new T.CylinderGeometry(.075,.13,.44,20),tan,0,.06,.5);jw.rotation.x=Math.PI/2;jw.scale.set(.95,1,.5);headG.add(jw);
 headG.add(bl(.085,nose,0,.2,.9,1.3,.85,.9,18,14));
 [-1,1].forEach(s=>{
  headG.add(bl(.1,tan,s*.15,.1,.36,1,.8,1.05));                     /* mejilla */
  headG.add(bl(.05,tan,s*.17,.45,.3,1.2,.6,.6,14,10));              /* ceja */
  headG.add(bl(.085,fur,s*.235,.32,.34,1,.85,.7));                  /* cuenca */
  headG.add(bl(.068,M(0xf1e4c4,.25),s*.24,.32,.37,1,.9,.8,16,12));  /* ojo */
  headG.add(bl(.04,M(0x0d0b09,.15),s*.25,.325,.415,1,1,.7,12,10));  /* pupila */
  const hl=bl(.012,new T.MeshBasicMaterial({color:0xffffff}),s*.24,.345,.445,1,1,1,8,6);hl.castShadow=false;headG.add(hl)})}
/* orejas: conos altos y huecos (abiertos al frente) con el interior canela, como en el logo */
const ears=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.25,.55,-.08);
 const e=new T.Mesh(new T.ConeGeometry(.21,.78,28),fur);e.position.y=.39;e.scale.z=.42;e.castShadow=true;
 const i=new T.Mesh(new T.ConeGeometry(.14,.6,24),tan);i.position.set(0,.33,.03);i.scale.z=.3;g.add(e,i);g.rotation.z=-s*.18;g.rotation.y=s*.3;g.rotation.x=-.1;headG.add(g);return g});
/* collar con la placa del logo */
const collar=fm(new T.TorusGeometry(.4,.055,8,22),M(0x8e2a1a,.5),0,1.28,.22);collar.rotation.x=Math.PI/2-.3;mBody.add(collar);
{const lt=new T.TextureLoader().load('logo-160.png');lt.colorSpace=T.SRGBColorSpace;const tag=new T.Mesh(new T.CircleGeometry(.14,24),new T.MeshStandardMaterial({map:lt,roughness:.4,metalness:.3}));tag.position.set(0,1.1,.6);tag.rotation.x=-.35;mBody.add(tag)}
/* la ropa: cabeza, cuello y ojos. Cada mundo tiene su conjunto y el visitante puede vestirlo a su gusto (armario junto a la terminal) */
const WEAR={head:{},face:{},eyes:{},neck:{},body:{}};
const wg=(slot,id,parent,build)=>{const g=new T.Group();build(g);g.visible=false;g.userData.wear=slot+':'+id;g.traverse(m=>{if(m.isMesh&&!m.userData.ns){m.castShadow=true;m.receiveShadow=true}});parent.add(g);WEAR[slot][id]=g};
const gold=M(0xd4a84a,.28,.9);
wg('head','casco',headG,g=>{const c=new T.Mesh(new T.SphereGeometry(.5,18,10,0,TAU,0,Math.PI/2),M(0xf2c230,.45));c.position.y=.5;const br=new T.Mesh(new T.CylinderGeometry(.64,.64,.04,24),M(0xf2c230,.45));br.position.y=.52;
 const rib=new T.Mesh(new T.BoxGeometry(.08,.05,.9),M(0xe0ae1c,.45));rib.position.y=.98;g.add(c,br,rib)});
wg('head','boina',headG,g=>{const b=new T.Mesh(new T.SphereGeometry(.4,18,10),M(0x111111,.7));b.position.set(.05,.72,-.05);b.scale.set(1.05,.32,1.05);b.rotation.z=-.25;const st=new T.Mesh(new T.SphereGeometry(.05,8,6),M(0x111,.7));st.position.set(.05,.86,-.05);g.add(b,st)});
wg('head','gorra',headG,g=>{const c=new T.Mesh(new T.SphereGeometry(.47,18,10,0,TAU,0,Math.PI/2),M(0xb3261e,.55));c.position.y=.52;const v=new T.Mesh(new T.CylinderGeometry(.34,.34,.035,20,1,false,-Math.PI/2,Math.PI),M(0xb3261e,.55));v.position.set(0,.53,.36);v.scale.z=1.4;g.add(c,v)});
wg('head','copa',headG,g=>{const br=new T.Mesh(new T.CylinderGeometry(.52,.52,.04,24),M(0x111,.4));br.position.y=.6;const top=new T.Mesh(new T.CylinderGeometry(.3,.32,.6,24),M(0x111,.4));top.position.y=.92;const band=new T.Mesh(new T.CylinderGeometry(.325,.325,.1,24),M(0x8e1f1a,.5));band.position.y=.68;g.add(br,top,band)});
wg('head','corona',headG,g=>{const r=new T.Mesh(new T.CylinderGeometry(.34,.34,.18,20,1,true),M(0xd4a84a,.28,.9,{side:T.DoubleSide}));r.position.y=.66;g.add(r);for(let i=0;i<6;i++){const a=i/6*TAU,s2=new T.Mesh(new T.ConeGeometry(.07,.22,4),gold);s2.position.set(Math.cos(a)*.34,.86,Math.sin(a)*.34);g.add(s2)}
 const gem=new T.Mesh(new T.OctahedronGeometry(.06,0),M(0xb3261e,.2,.3));gem.position.set(0,.66,.35);g.add(gem)});
wg('head','audifonos',headG,g=>{const band=new T.Mesh(new T.TorusGeometry(.6,.045,8,28,Math.PI),M(0xc9ced6,.4,.3));band.position.set(0,.3,-.02);g.add(band);[-1,1].forEach(s=>{const c=new T.Mesh(new T.CylinderGeometry(.18,.18,.12,18),M(0x4a5058,.4,.3));c.position.set(s*.6,.3,-.02);c.rotation.z=Math.PI/2;g.add(c)})});
wg('head','capucha',headG,g=>{const h=new T.Mesh(new T.SphereGeometry(.6,16,10,0,TAU,0,Math.PI*.55),M(0x15181a,.8));h.position.set(0,.28,-.12);h.rotation.x=-.5;g.add(h)});
wg('neck','panuelo',mBody,g=>{const b=new T.Mesh(new T.ConeGeometry(.46,.5,6),M(0xb3261e,.6));b.position.set(0,1.08,.36);b.rotation.x=Math.PI+.35;b.scale.set(1,.55,.6);g.add(b)});
wg('neck','bufanda',mBody,g=>{const sc=new T.Mesh(new T.TorusGeometry(.43,.09,8,22),M(0xb3261e,.7));sc.position.set(0,1.3,.2);sc.rotation.x=Math.PI/2-.3;const tail=new T.Mesh(new T.BoxGeometry(.16,.5,.06),M(0xb3261e,.7));tail.position.set(.22,1.05,.55);tail.rotation.z=.2;g.add(sc,tail)});
wg('neck','corbatin',mBody,g=>{[-1,1].forEach(s=>{const c=new T.Mesh(new T.ConeGeometry(.11,.22,4),M(0x111,.45));c.rotation.z=s*Math.PI/2;c.position.set(s*.11,1.2,.56);g.add(c)});const k=new T.Mesh(new T.SphereGeometry(.05,8,6),M(0x111,.45));k.position.set(0,1.2,.58);g.add(k)});
wg('neck','cadena',mBody,g=>{const c=new T.Mesh(new T.TorusGeometry(.42,.035,6,28),gold);c.position.set(0,1.22,.24);c.rotation.x=Math.PI/2-.35;const p=new T.Mesh(new T.CylinderGeometry(.09,.09,.03,16),gold);p.position.set(0,1.02,.6);p.rotation.x=-1.2;g.add(c,p)});
wg('eyes','visor',headG,g=>{const v=new T.Mesh(new T.BoxGeometry(.78,.11,.06),M(0x39ff88,.3,0,{emissive:0x39ff88,emissiveIntensity:1.4}));v.position.set(0,.36,.44);v.userData.ns=true;g.add(v)});
wg('eyes','redondos',headG,g=>{[-1,1].forEach(s=>{const r=new T.Mesh(new T.TorusGeometry(.11,.018,6,20),M(0x2a2622,.4,.5));r.position.set(s*.29,.35,.45);r.rotation.y=s*.5;g.add(r)});const br=new T.Mesh(new T.BoxGeometry(.3,.02,.02),M(0x2a2622,.4,.5));br.position.set(0,.37,.5);g.add(br)});
wg('eyes','sol',headG,g=>{[-1,1].forEach(s=>{const l=new T.Mesh(new T.BoxGeometry(.24,.13,.03),M(0x0b0b0c,.08,.6));l.position.set(s*.27,.35,.46);l.rotation.y=s*.45;g.add(l)});const br=new T.Mesh(new T.BoxGeometry(.32,.025,.02),M(0x0b0b0c,.2,.6));br.position.set(0,.38,.5);g.add(br)});
wg('eyes','monoculo',headG,g=>{const r=new T.Mesh(new T.TorusGeometry(.12,.016,6,22),gold);r.position.set(.29,.35,.45);r.rotation.y=.5;const ch=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(.38,.27,.44),new T.Vector3(.45,.05,.3),new T.Vector3(.3,-.2,.2)]),12,.008,4),gold);g.add(r,ch)});
/* ---- más ropa: cabeza, cara, ojos, cuello y cuerpo (de los mundos y de la vida real) ---- */
const WM=(c,r=.6,m=0,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m,envMapIntensity:.4},o||{}));
const WMS=(c,r=.6)=>WM(c,r,0,{side:T.DoubleSide});
const wm=(geo,mat,x,y,z)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);return m};
/* capa frontal de esfera: sirve para máscaras que se curvan con la cara */
const cap=(r,pl,tl,ts=.5)=>new T.SphereGeometry(r,32,24,Math.PI/2-pl/2,pl,ts,tl);
const paint=(w,h,f)=>{const x=tex(w,h,f);x.colorSpace=T.SRGBColorSpace;return x};
/* cabeza */
wg('head','vaquero',headG,g=>{const pr=[[.08,0],[.62,0],[.74,.05],[.8,.12],[.79,.14],[.72,.08],[.6,.035],[.08,.035]].map(([x,y])=>new T.Vector2(x,y));const br=wm(new T.LatheGeometry(pr,40),WMS(0x7a4a24,.75),0,.6,-.02);br.rotation.x=-.08;
 const cr=wm(new T.CylinderGeometry(.3,.37,.42,28),WM(0x7a4a24,.75),0,.83,-.02);const dent=wm(new T.SphereGeometry(.3,24,10,0,TAU,0,Math.PI/2),WM(0x6a3e1c,.75),0,1.0,-.02);dent.scale.set(1,.35,1);
 const band=wm(new T.CylinderGeometry(.375,.375,.08,28,1,true),WMS(0x2a1a10,.6),0,.66,-.02);g.add(br,cr,dent,band)});
wg('head','chef',headG,g=>{const w=WM(0xf7f4ee,.85);const bnd=wm(new T.CylinderGeometry(.4,.42,.26,28),w,0,.68,-.02);g.add(bnd);
 [[0,1.02,0,.32],[-.22,.94,.06,.22],[.22,.94,.06,.22],[-.16,.96,-.2,.22],[.18,.97,-.18,.22],[0,.9,.2,.22]].forEach(([x,y,z,r])=>g.add(wm(new T.SphereGeometry(r,20,16),w,x,y,z)))});
wg('head','lana',headG,g=>{const st=paint(64,64,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#e0a52a':'#b3261e';c.fillRect(0,i*h/8,w,h/8)}});const k=WM(0xffffff,.95,0,{map:st});
 const hb=wm(new T.SphereGeometry(.47,28,16,0,TAU,0,Math.PI/2),k,0,.5,-.04);hb.scale.y=1.1;const rim=wm(new T.TorusGeometry(.46,.07,10,32),WM(0xb3261e,.95),0,.52,-.04);rim.rotation.x=Math.PI/2;
 const pom=wm(new T.IcosahedronGeometry(.13,2),WM(0xf3ead8,1),0,1.04,-.04);g.add(hb,rim,pom)});
wg('head','birrete',headG,g=>{const b=WM(0x14161a,.55);const base=wm(new T.CylinderGeometry(.36,.4,.24,28),b,0,.66,-.02);const top=wm(new T.BoxGeometry(.95,.04,.95),b,0,.8,-.02);top.rotation.y=Math.PI/4;
 const bt=wm(new T.CylinderGeometry(.04,.04,.03,10),gold,0,.83,-.02);const cord=wm(new T.CylinderGeometry(.01,.01,.5,6),gold,.33,.6,.25);cord.rotation.z=.15;const tas=wm(new T.ConeGeometry(.05,.16,10),gold,.36,.34,.25);g.add(base,top,bt,cord,tas)});
wg('head','fiesta',headG,g=>{const st=paint(128,128,(c,w,h)=>{c.fillStyle='#2f7fd6';c.fillRect(0,0,w,h);c.fillStyle='#f2c230';for(let i=-h;i<w;i+=26){c.beginPath();c.moveTo(i,h);c.lineTo(i+13,h);c.lineTo(i+13+h,0);c.lineTo(i+h,0);c.fill()}});
 const cn=wm(new T.ConeGeometry(.26,.68,28),WM(0xffffff,.6,0,{map:st}),.08,.98,-.02);cn.rotation.z=-.18;const pm=wm(new T.IcosahedronGeometry(.08,2),WM(0xb3261e,.9),.15,1.33,-.02);g.add(cn,pm)});
/* cara */
wg('face','anon',headG,g=>{const fc=paint(256,256,(c,w,h)=>{c.fillStyle='#f1e7d2';c.fillRect(0,0,w,h);const gr=c.createRadialGradient(w/2,h*.45,20,w/2,h*.45,w*.6);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(90,60,30,.25)');c.fillStyle=gr;c.fillRect(0,0,w,h);
  c.fillStyle='rgba(214,96,96,.45)';[[.3,.56],[.7,.56]].forEach(([x,y])=>{c.beginPath();c.ellipse(x*w,y*h,22,13,0,0,TAU);c.fill()});
  c.strokeStyle='#1a1410';c.lineCap='round';c.lineWidth=6;[[-1],[1]].forEach(([s])=>{c.beginPath();c.moveTo(w/2+s*14,h*.3);c.quadraticCurveTo(w/2+s*50,h*.2,w/2+s*86,h*.32);c.stroke()});
  c.fillStyle='#0b0908';[-1,1].forEach(s=>{c.beginPath();c.ellipse(w/2+s*48,h*.4,22,8,s*.12,0,TAU);c.fill()});
  c.fillStyle='#1a1410';c.beginPath();c.moveTo(w/2,h*.62);c.bezierCurveTo(w/2-30,h*.57,w/2-62,h*.6,w/2-80,h*.52);c.bezierCurveTo(w/2-70,h*.66,w/2-34,h*.68,w/2,h*.65);c.bezierCurveTo(w/2+34,h*.68,w/2+70,h*.66,w/2+80,h*.52);c.bezierCurveTo(w/2+62,h*.6,w/2+30,h*.57,w/2,h*.62);c.fill();
  c.lineWidth=4;c.beginPath();c.moveTo(w/2-44,h*.72);c.quadraticCurveTo(w/2,h*.79,w/2+44,h*.72);c.stroke();c.fillRect(w/2-3,h*.76,6,h*.14);
  c.strokeStyle='rgba(60,40,20,.35)';c.lineWidth=2;c.beginPath();c.moveTo(w/2,h*.36);c.lineTo(w/2-6,h*.52);c.lineTo(w/2+4,h*.54);c.stroke()});
 const mk=wm(cap(.56,2.0,1.75,.5),WM(0xffffff,.45,0,{map:fc,side:T.DoubleSide}),0,.24,.44);mk.scale.set(1,1.08,1.02);
 const strap=wm(new T.TorusGeometry(.47,.02,6,32),WM(0x111111,.6),0,.32,.02);strap.rotation.x=Math.PI/2;strap.scale.set(1,1.1,1);g.add(mk,strap)});
wg('face','cubrebocas',headG,g=>{const pl=paint(128,64,(c,w,h)=>{c.fillStyle='#8fc6e8';c.fillRect(0,0,w,h);c.fillStyle='rgba(40,90,130,.35)';for(let i=1;i<4;i++)c.fillRect(0,i*h/4-1,w,3);c.fillStyle='#e8f4fb';c.fillRect(0,0,w,4)});
 const mk=wm(cap(.3,2.2,1.4,.85),WM(0xffffff,.9,0,{map:pl,side:T.DoubleSide}),0,.14,.6);mk.scale.set(1.05,.75,1.05);g.add(mk);
 [-1,1].forEach(s=>{const e=wm(new T.TorusGeometry(.2,.012,6,20,Math.PI*1.1),WM(0xf3f6f8,.8),s*.33,.22,.38);e.rotation.y=s*Math.PI/2;g.add(e)})});
wg('face','bandana',headG,g=>{const bd=paint(128,128,(c,w,h)=>{c.fillStyle='#a9201a';c.fillRect(0,0,w,h);c.fillStyle='#f3ead8';for(let i=0;i<60;i++){c.beginPath();c.arc(Math.random()*w,Math.random()*h,1+Math.random()*3,0,TAU);c.fill()}c.strokeStyle='#f3ead8';c.lineWidth=2;c.strokeRect(6,6,w-12,h-12)});
 const mk=wm(cap(.34,2.4,1.5,.95),WM(0xffffff,.85,0,{map:bd,side:T.DoubleSide}),0,.15,.52);mk.scale.set(1.15,.95,1.1);const tip=wm(new T.ConeGeometry(.2,.32,4),WM(0xa9201a,.85,0,{map:bd}),0,-.24,.6);tip.rotation.x=Math.PI;tip.scale.z=.35;g.add(mk,tip)});
wg('face','payaso',headG,g=>{g.add(wm(new T.SphereGeometry(.12,24,18),WM(0xe01b1b,.15,0,{envMapIntensity:1}),0,.2,.93))});
/* ojos */
wg('eyes','lentes3d',headG,g=>{const fr=WM(0xf4f1ea,.7);const f=wm(new T.BoxGeometry(.74,.17,.03),fr,0,.34,.46);g.add(f);
 [[-1,0xd8262b],[1,0x2fc6d8]].forEach(([s,c])=>{const l=wm(new T.PlaneGeometry(.22,.11),WM(c,.15,0,{transparent:true,opacity:.75,side:T.DoubleSide}),s*.2,.34,.48);l.userData.ns=true;g.add(l);const a=wm(new T.BoxGeometry(.02,.03,.5),fr,s*.37,.36,.22);g.add(a)})});
wg('eyes','pixel',headG,g=>{const k=WM(0x0b0b0c,.3);const px=.055;
 ['111111111111','011110011110','001100001100'].forEach((row,ry)=>[...row].forEach((v,i)=>{if(v==='1'){const b=wm(new T.BoxGeometry(px,px,.04),k,(i-5.5)*px,.4-ry*px,.47);g.add(b)}}));
 [-1,1].forEach(s=>{const sh=wm(new T.BoxGeometry(px*.9,px*.9,.04),WM(0xffffff,.3),s*.19-.03*s,.36,.495);g.add(sh)})});
wg('eyes','vr',headG,g=>{const bx=wm(rbox(.7,.28,.26),WM(0xf2f2f2,.35),0,.34,.5);const fp=wm(new T.PlaneGeometry(.6,.2),WM(0x0b0d12,.08,.3),0,.34,.635);
 const led=wm(new T.CircleGeometry(.018,10),WM(0x39ff88,.3,0,{emissive:0x39ff88,emissiveIntensity:2}),.24,.43,.637);led.userData.ns=true;const st=wm(new T.TorusGeometry(.45,.035,6,30),WM(0x26282c,.7),0,.34,.06);st.rotation.x=Math.PI/2;g.add(bx,fp,led,st)});
/* cuello */
wg('neck','gafete',mBody,g=>{const card=paint(128,176,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle='#0a62e8';c.fillRect(0,0,w,34);c.fillStyle='#fff';c.font='bold 18px sans-serif';c.textAlign='center';c.fillText('STAFF',w/2,24);
  c.fillStyle='#d9d4c8';c.fillRect(34,46,60,60);c.fillStyle='#1a130e';c.beginPath();c.moveTo(44,104);c.lineTo(64,56);c.lineTo(84,104);c.fill();c.fillStyle='#14171f';c.font='bold 15px sans-serif';c.fillText('GABRIEL',w/2,130);c.font='12px monospace';c.fillText('DEV · USAC',w/2,150)});
 const ly=wm(new T.TorusGeometry(.42,.018,6,30),WM(0x0a62e8,.6),0,1.26,.22);ly.rotation.x=Math.PI/2-.3;const cd=wm(new T.PlaneGeometry(.22,.3),WM(0xffffff,.5,0,{map:card,side:T.DoubleSide}),.0,.72,.67);cd.rotation.x=-.32;
 const clip=wm(new T.BoxGeometry(.05,.05,.02),WM(0xc9ced6,.3,.8),0,.88,.63);g.add(ly,cd,clip)});
wg('neck','medalla',mBody,g=>{const rb=wm(new T.TorusGeometry(.42,.03,6,30),WM(0x2f7fd6,.7),0,1.25,.22);rb.rotation.x=Math.PI/2-.3;const md=wm(new T.CylinderGeometry(.12,.12,.03,28),gold,0,.76,.66);md.rotation.x=Math.PI/2-.3;
 const st=wm(new T.CircleGeometry(.07,5),WM(0xb3261e,.4),0,.765,.682);st.rotation.x=-.3;g.add(rb,md,st)});
wg('neck','picos',mBody,g=>{const c=wm(new T.TorusGeometry(.41,.07,10,30),WM(0x111111,.45),0,1.28,.22);c.rotation.x=Math.PI/2-.3;g.add(c);
 for(let i=0;i<10;i++){const a=i/10*TAU,sp=wm(new T.ConeGeometry(.04,.12,10),WM(0xd8dde4,.2,.9),Math.sin(a)*.47,1.28-Math.cos(a)*.47*Math.sin(.3),.22+Math.cos(a)*.47*Math.cos(.3));sp.lookAt(0,1.28,.22);sp.rotateX(-Math.PI/2);g.add(sp)}});
/* cuerpo: prendas que siguen la forma del torso */
const TP=[[.64,.3],[.65,.48],[.59,.78],[.49,1.04],[.39,1.24],[.28,1.36]].map(([x,y])=>new T.Vector2(x,y));
function garment(g,mat,o={}){const tr=wm(new T.LatheGeometry(TP,36),mat,0,.18,-.3);tr.rotation.x=.34;tr.scale.set(1,1,.88);mat.side=T.DoubleSide;
 const ch=wm(new T.SphereGeometry(.39,28,20),mat,0,1.04,.24);ch.scale.set(1.02,1.18,.82);g.add(tr,ch);
 if(o.sleeves)[-1,1].forEach(s=>{const sl=wm(new T.CylinderGeometry(.125,.14,.42,20),mat,s*.22,.8,.33);sl.rotation.x=-.06;g.add(sl);if(o.cuff)g.add(wm(new T.TorusGeometry(.125,.03,8,20),o.cuff,s*.22,.6,.335)).children.at(-1).rotation.x=Math.PI/2})}
wg('body','hoodie',mBody,g=>{const m=WM(0x2b2e33,.92);garment(g,m,{sleeves:1,cuff:WM(0x1e2024,.95)});const hd=wm(new T.SphereGeometry(.42,24,16,0,TAU,0,Math.PI*.6),m,0,1.42,-.08);hd.rotation.x=-1.9;hd.scale.set(1.05,.8,.9);
 const pk=wm(new T.BoxGeometry(.5,.2,.05),WM(0x24272b,.95),0,.68,.5);pk.rotation.x=-.25;[-1,1].forEach(s=>{const d=wm(new T.CylinderGeometry(.012,.012,.3,6),WM(0xeeeeee,.6),s*.1,1.05,.58);g.add(d)});g.add(hd,pk)});
wg('body','bata',mBody,g=>{const m=WM(0xf4f6f6,.75);garment(g,m,{sleeves:1});[-1,1].forEach(s=>{const lp=wm(new T.BoxGeometry(.14,.4,.03),WM(0xe6eaea,.75),s*.13,1.12,.55);lp.rotation.set(-.3,0,s*.35);g.add(lp)});
 const pk=wm(new T.BoxGeometry(.16,.13,.02),WM(0xe6eaea,.75),.2,.9,.6);pk.rotation.x=-.3;const pen=wm(new T.CylinderGeometry(.012,.012,.16,8),WM(0x0a62e8,.4),.2,.98,.62);g.add(pk,pen)});
wg('body','chaleco',mBody,g=>{const m=WM(0xff6a1a,.6);garment(g,m);const rf=WM(0xe8eef2,.25,.6);
 [.6,.9].forEach(y=>{const b=wm(new T.CylinderGeometry(.66-.12*(y-.6),.66-.12*(y-.6),.07,36,1,true),rf,0,y,-.06);b.rotation.x=.34;b.scale.set(1.03,1,.92);b.material.side=T.DoubleSide;g.add(b)})});
wg('body','chamarra',mBody,g=>{const m=WM(0x3a2418,.38,.1);m.userData.pbr='cuero';garment(g,m,{sleeves:1});const zp=wm(new T.BoxGeometry(.02,.6,.02),WM(0xc9ced6,.25,.9),.04,.98,.58);zp.rotation.x=-.32;
 [-1,1].forEach(s=>{const c=wm(new T.BoxGeometry(.2,.26,.04),WM(0x2e1c12,.4,.1),s*.18,1.3,.42);c.rotation.set(-.6,0,s*.5);g.add(c)});g.add(zp)});
wg('body','camiseta',mBody,g=>{const lt=new T.TextureLoader().load('logo-160.png');lt.colorSpace=T.SRGBColorSpace;const m=WM(0xf2efe6,.85);garment(g,m,{sleeves:1});
 const lg=wm(new T.CircleGeometry(.16,28),WM(0xffffff,.6,0,{map:lt}),0,.98,.585);lg.rotation.x=-.3;g.add(lg)});
wg('body','sheriff',mBody,g=>{const m=WM(0x6a3e20,.55);garment(g,m);const st=sheriffStar(.13);st.rotation.x=Math.PI/2-.3;st.position.set(.2,1.04,.6);g.add(st);
 [-1,1].forEach(s=>{const fr=wm(new T.CylinderGeometry(.012,.012,.2,6),WM(0x4a2a14,.7),s*.5,.62,.2);g.add(fr)})});
wg('body','capa',mBody,g=>{const m=WMS(0xb3261e,.6);const cp=wm(new T.CylinderGeometry(.42,.85,1.3,32,1,true,Math.PI*.6,Math.PI*.8),m,0,.72,-.18);cp.rotation.x=.18;
 const cl=wm(new T.TorusGeometry(.4,.04,8,28),WM(0xd4a84a,.3,.9),0,1.3,.2);cl.rotation.x=Math.PI/2-.3;g.add(cp,cl)});
const WDEF={kraft:{head:'casco',face:'none',neck:'panuelo',eyes:'none',body:'chaleco'},cine:{head:'boina',face:'none',neck:'bufanda',eyes:'sol',body:'chamarra'},pc:{head:'audifonos',face:'none',neck:'gafete',eyes:'redondos',body:'camiseta'},hacker:{head:'none',face:'anon',neck:'none',eyes:'none',body:'hoodie'},oeste:{head:'vaquero',face:'bandana',neck:'none',eyes:'none',body:'sheriff'}};
let ward={mode:'auto',head:'none',face:'none',neck:'none',eyes:'none',body:'none'};try{const sv=JSON.parse(localStorage.getItem('gsWard')||'null');if(sv&&sv.mode)ward=sv}catch(e){}
function wearNow(){const o=ward.mode==='auto'?WDEF[G.worldName]||WDEF.kraft:ward;Object.entries(WEAR).forEach(([slot,items])=>Object.entries(items).forEach(([id,g])=>g.visible=o[slot]===id));syncPV(o);return o}
/* vista previa del armario: un probador 3D pequeño con una copia del guardián que gira */
let pv=null;
function syncPV(o){if(!pv)return;o=o||(ward.mode==='auto'?WDEF[G.worldName]||WDEF.kraft:ward);pv.dog.traverse(x=>{if(x.userData.wear){const [sl,id]=x.userData.wear.split(':');x.visible=o[sl]===id}});pv.hop=performance.now()}
window.gsWardPreview=cv=>{if(!pv){const r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;
  const sc=new T.Scene();sc.environment=S.environment;sc.add(luzLegada(new T.HemisphereLight(0xfff4e6,0x3a2a1a,.9)));const dl=luzLegada(new T.DirectionalLight(0xffffff,1.1));dl.position.set(2.5,4,3.5);sc.add(dl);
  const cam=new T.PerspectiveCamera(30,1,.1,50);cam.position.set(0,1.75,6.6);cam.lookAt(0,1.2,0);
  const dog=mBody.clone(true);dog.position.set(0,0,0);dog.rotation.set(0,0,0);const base=new T.Mesh(new T.CylinderGeometry(1.1,1.2,.12,40),new T.MeshStandardMaterial({color:0x2a2622,roughness:.6}));base.position.y=-.06;
  sc.add(dog,base);pv={r,sc,cam,dog,on:false,hop:0,cv,w:0,h:0}}
 pv.on=true;syncPV()};
window.gsWardPreviewOff=()=>{if(pv)pv.on=false};
function pvFrame(now,dt){if(!pv||!pv.on)return;const w=pv.cv.clientWidth,h=pv.cv.clientHeight;if(w&&h&&(w!==pv.w||h!==pv.h)){pv.w=w;pv.h=h;pv.r.setSize(w,h,false);pv.cam.aspect=w/h;pv.cam.updateProjectionMatrix()}
 pv.dog.rotation.y+=dt*.7;const q=(now-pv.hop)/550;pv.dog.position.y=q<1?Math.sin(q*Math.PI)*.35:0;pv.r.render(pv.sc,pv.cam)}
window.gsWard={get:()=>({...ward,current:wearNow()}),set(slot,id){if(ward.mode==='auto'){Object.assign(ward,WDEF[G.worldName]||WDEF.kraft)}ward.mode='custom';ward[slot]=id;try{localStorage.setItem('gsWard',JSON.stringify(ward))}catch(e){}wearNow();petT=performance.now()},
 auto(){ward.mode='auto';try{localStorage.setItem('gsWard',JSON.stringify(ward))}catch(e){}wearNow();petT=performance.now()}};
MASC.scale.setScalar(.92);MASC.position.set(2.6,0,2.4);
let petT=-1,petN=0,earT=0,mYaw=0;const mPrev=new T.Vector3(),mSpot=new T.Vector3(),vR=new T.Vector3(),vF=new T.Vector3();
window.gsPet=()=>{petT=performance.now()};
function mascotDress(w){wearNow();rug.material.map=RUGS[w]||RUGS.kraft;rug.material.needsUpdate=true}
const mNdc=new T.Vector2(),mRay=new T.Raycaster(),mPlane=new T.Plane(new T.Vector3(0,1,0),0),mHit=new T.Vector3();
function mascotFrame(now,t,kf,ck){
 /* dónde se pone: en su capítulo, en su alfombra; en los demás, junto al objeto que se está viendo */
 const atHome=ck&&ck.sec&&ck.sec.id==='mascota';
 const atHero=ck&&ck.sec&&ck.sec.id==='hero';
 /* en los capítulos se sienta en una esquina de abajo de la pantalla (sobre la mesa) y se hace más chico cuando la cámara está cerca */
 let mSc=1;
 if(atHome){mSpot.copy(MHHOME)}else if(atHero){const hs=G.worldName==="cine"?[3.6,3.7]:[4.2,2.2];mSpot.set(hs[0],0,hs[1])}
 else{mNdc.set(G.mob?.5:.62,G.mob?-.42:-.5);mRay.setFromCamera(mNdc,C);if(mRay.ray.intersectPlane(mPlane,mHit)){mSpot.copy(mHit);mSpot.y=0}mSc=Math.max(.42,Math.min(1,G.cur.d/13))}
 if(G.cur.d>40||(G.mob&&!atHome&&!atHero))mSpot.copy(MHHOME);
 MASC.scale.setScalar(MASC.scale.x+(mSc-MASC.scale.x)*kf(3));
 mPrev.copy(MASC.position);MASC.position.x+=(mSpot.x-MASC.position.x)*kf(1.7);MASC.position.z+=(mSpot.z-MASC.position.z)*kf(1.7);
 const sp=Math.hypot(MASC.position.x-mPrev.x,MASC.position.z-mPrev.z),run=sp>.02;
 /* orientación: hacia donde corre; quieto, mira a la cámara */
 const want=run?Math.atan2(MASC.position.x-mPrev.x,MASC.position.z-mPrev.z):Math.atan2(C.position.x-MASC.position.x,C.position.z-MASC.position.z);
 let d=want-mYaw;d=Math.atan2(Math.sin(d),Math.cos(d));mYaw+=d*kf(run?8:3);MASC.rotation.y=mYaw;
 /* trote o respiración */
 let y=run&&!still?Math.abs(Math.sin(t*15))*.22:0;
 if(petT>0){const q=(now-petT)/650;if(q<1)y+=Math.sin(q*Math.PI)*.9;else if(now-petT>2400)petT=-1}
 MASC.position.y=y;if(G.mBlob){G.mBlob.position.set(MASC.position.x,.014,MASC.position.z);G.mBlob.material.opacity=.85*Math.max(.2,1-y*.8)}mBody.rotation.x=run?.12:0;mBody.scale.y=1+(still?0:Math.sin(t*2.2)*.015);
 /* la cabeza sigue al cursor (la lámpara) */
 if(!run){MASC.updateMatrixWorld();vF.copy(G.lampT);MASC.worldToLocal(vF);const yaw=Math.max(-.9,Math.min(.9,Math.atan2(vF.x,vF.z))),pitch=Math.max(-.35,Math.min(.25,-Math.atan2(1.4-vF.y,Math.hypot(vF.x,vF.z))*.6));
  headG.rotation.y+=(yaw-headG.rotation.y)*kf(5);headG.rotation.x+=(pitch-headG.rotation.x)*kf(5)}else{headG.rotation.y*=.9;headG.rotation.x*=.9}
 /* cola y orejas */
 const happy=petT>0||run;tailG.rotation.z=still?0:Math.sin(t*(happy?22:5.5))*(happy?.75:.3);
 if(now>earT){earT=now+2500+Math.random()*4000;ears[Math.random()<.5?0:1].userData.tw=now}
 ears.forEach((e,i)=>{const s=i?1:-1,tw=e.userData.tw&&now-e.userData.tw<260?Math.sin((now-e.userData.tw)/260*Math.PI)*.35:0;e.rotation.z=-s*(.16+(petT>0?-.12:0))+s*tw})}
shot('#mascota',MH,{az:.25,el:.52,d:6.4,fy:.9});
function dress(w){mascotDress(w);Object.entries(DECO).forEach(([k,gs])=>gs.forEach(g=>g.visible=k===w));
 CHAP.forEach((cl,i)=>{const u=VAR[w]&&VAR[w][i]?w:w==='oeste'?'kraft':w;cl.userData.base.forEach(o=>o.visible=u==='kraft'&&!VAR.kraft[i]);Object.keys(VAR).forEach(k=>{if(VAR[k][i])VAR[k][i].visible=k===u})})}
const HEROSET=new Set(Object.values(HEROES).map(h=>h.g));
export { HEROSET, MH, WEAR, cap, dress, mascotFrame, pvFrame };
