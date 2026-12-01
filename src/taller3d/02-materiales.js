/* Utilidades: texturas pintadas en canvas, materiales y geometrías base */
import { MAXA, T, TAU } from './01-escena.js';
/* ---------- utilidades ---------- */
const rnd=(a,b)=>a+Math.random()*(b-a),ease=x=>1-Math.pow(1-x,3),texs=[];let MICRO=null;
const MICRO_DRAW=(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=110+Math.random()*40|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2)}};
function tex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),t=new T.CanvasTexture(c);
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=MAXA;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1])}
 t.redraw=()=>{g.clearRect(0,0,w,h);draw(g,w,h);t.needsUpdate=true};t.redraw();texs.push(t);return t}
if(document.fonts)document.fonts.ready.then(()=>texs.forEach(t=>t.redraw()));
MICRO=tex(256,256,MICRO_DRAW,[6,6]);MICRO.colorSpace=T.NoColorSpace;   /* repinta cuando cargan las fuentes */
function noise(g,w,h,n,a){for(let i=0;i<n;i++){g.fillStyle=Math.random()<.5?`rgba(0,0,0,${Math.random()*a})`:`rgba(255,255,255,${Math.random()*a})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2)}}
function paper(w,h,base,draw){return tex(w,h,(g,W,Hh)=>{g.fillStyle=base;g.fillRect(0,0,W,Hh);noise(g,W,Hh,W*Hh/70,.05);draw(g,W,Hh)})}
function wrap(g,txt,x,y,maxW,lh){let line='';for(const w of txt.split(' ')){const t=line?line+' '+w:w;if(g.measureText(t).width>maxW&&line){g.fillText(line,x,y);line=w;y+=lh}else line=t}g.fillText(line,x,y);return y+lh}
function bars(g,x,y,w,rows,lh,col){g.fillStyle=col;for(let i=0;i<rows;i++)g.fillRect(x,y+i*lh,w*(i%5===4?rnd(.4,.7):rnd(.88,1)),lh*.38)}
const M=(c,r=.6,m=0,o)=>{const mt=new T.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o||{}));if(!mt.map&&!mt.emissiveMap&&MICRO&&!mt.transparent){mt.bumpMap=MICRO;mt.bumpScale=m>.5?.0025:.004}return mt};
const grp=(...m)=>{const g=new T.Group();g.add(...m);return g};
const ext=(s,d,bev=.03)=>{const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:2,curveSegments:20});g.rotateX(-Math.PI/2);g.translate(0,bev,0);return g};
function rr(s,x,y,w,h,r){s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
function poly(p,n,r,rot=0){for(let i=0;i<n;i++){const a=i/n*TAU+rot,x=Math.cos(a)*r,y=Math.sin(a)*r;i?p.lineTo(x,y):p.moveTo(x,y)}p.closePath();return p}
const F={h:'"Alfa Slab One",serif',w:'"Rye",serif',m:'"Special Elite",monospace',s:'"Newsreader",serif',d:'"Alegreya Sans",sans-serif'};

/* ---------- materiales ---------- */
const brass=M(0xc9973f,.3,.92),steel=M(0xbcc3cb,.26,.95),dark=M(0x1d1a17,.45,.25),cream=M(0xece4d4,.35,0,{side:T.DoubleSide});
export { F, M, MICRO, bars, brass, cream, dark, ease, ext, grp, noise, paper, poly, rnd, rr, steel, tex, texs, wrap };
