/* La mesa de trabajo y las luces */
import { S, T, TAU, lite, luzLegada } from './01-escena.js';
import { M, noise, rnd, tex } from './02-materiales.js';
/* ---------- la mesa ---------- */
const deskTex=tex(1024,1024,(g,w,h)=>{g.fillStyle='#efe1c8';g.fillRect(0,0,w,h);
 for(let i=0;i<360;i++){const x=Math.random()*w,a=Math.random()*.12;g.strokeStyle=`rgba(90,52,18,${a})`;g.lineWidth=rnd(.6,3.6);g.beginPath();g.moveTo(x,0);for(let y=0;y<=h;y+=32)g.lineTo(x+Math.sin(y*.005+i*.7)*rnd(2,8),y);g.stroke()}
 for(let i=0;i<7;i++){const x=rnd(40,w-40),y=rnd(40,h-40);g.strokeStyle='rgba(80,44,14,.12)';for(let k=1;k<8;k++){g.lineWidth=1.3;g.beginPath();g.ellipse(x,y,k*4,k*12,0,0,TAU);g.stroke()}}
 for(let i=0;i<4;i++){const x=rnd(80,w-80),y=rnd(80,h-80),r=rnd(34,52);g.strokeStyle='rgba(70,36,10,.22)';g.lineWidth=rnd(3,6);g.beginPath();g.arc(x,y,r,rnd(0,1),rnd(4.6,6.2));g.stroke()}
 for(let i=0;i<6;i++){const x=rnd(0,w),y=rnd(0,h),r=rnd(40,110),gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(60,30,8,.16)');gr.addColorStop(1,'rgba(60,30,8,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
 for(let i=0;i<70;i++){g.strokeStyle=`rgba(255,245,225,${rnd(.08,.22)})`;g.lineWidth=rnd(.5,1.4);const x=rnd(0,w),y=rnd(0,h),l=rnd(20,90),a=rnd(-.6,.6);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
 noise(g,w,h,18000,.06);g.fillStyle='rgba(50,28,8,.3)';for(let x=0;x<w;x+=256){g.fillRect(x,0,3,h);for(let y=60;y<h;y+=300){g.fillStyle='rgba(30,18,6,.55)';g.beginPath();g.arc(x+14,y,3.5,0,TAU);g.arc(x+w*.0+242,y+120,3.5,0,TAU);g.fill();g.fillStyle='rgba(50,28,8,.3)'}}},[3,9]);
const deskMat=M(0xd8c29d,.86,0,{map:deskTex,envMapIntensity:.25});
const desk=new T.Mesh(new T.PlaneGeometry(300,200),deskMat);desk.rotation.x=-Math.PI/2;desk.position.set(55,0,0);desk.receiveShadow=true;S.add(desk);

/* ---------- luces ---------- */
const hemi=luzLegada(new T.HemisphereLight(0xfff4e6,0x6b4a2a,.5));S.add(hemi);
const fill=luzLegada(new T.DirectionalLight(0xfff6ea,.26));fill.position.set(-6,10,6);S.add(fill);
const rim=luzLegada(new T.DirectionalLight(0xffd9a8,.3));rim.position.set(4,7,-12);S.add(rim);
/* lámpara: con unidades físicas la caída es 1/d^decay; decay .4 y ×6 reproducen la caída de r128 (decay 1.1, distancia 44) a la altura de la mesa */
const lamp=luzLegada(new T.SpotLight(0xfff6ea,3.1,44,.4,.32,.4),6);lamp.castShadow=true;
lamp.shadow.mapSize.set(lite?512:1024,lite?512:1024);lamp.shadow.camera.near=2;lamp.shadow.camera.far=32;lamp.shadow.bias=-.0005;lamp.shadow.radius=lite?2:5;lamp.shadow.blurSamples=lite?6:12;   /* sombra de borde suave */
S.add(lamp,lamp.target);
export { desk, deskMat, deskTex, hemi, lamp, rim };
