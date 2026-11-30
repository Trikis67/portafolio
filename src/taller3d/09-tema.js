/* La mesa y la niebla siguen al mundo elegido */
import { G } from './estado.js';
import { S, T, still } from './01-escena.js';
import { rnd } from './02-materiales.js';
import { deskMat, hemi, lamp, rim } from './03-mesa.js';
import { DESKS, HEROES, LOOK, RIM, RIMK, RIMU, worldFromBody } from './04-objetos.js';
import { dress } from './06-guardian.js';
import { buildAnchors } from './07-camara.js';
import { dust } from './08-bigbang.js';
/* ---------- tema: mesa y niebla siguen al tema elegido ---------- */
S.fog=new T.Fog(0xd8c29d,42,120);
function readTheme(){const cs=getComputedStyle(document.body),bg=cs.getPropertyValue('--bg').trim(),w=worldFromBody(),L=LOOK[w];
 if(w!==G.worldName){const prev=G.worldName;G.worldName=w;Object.entries(HEROES).forEach(([k,h])=>h.g.visible=k===w);deskMat.map=DESKS[w];deskMat.needsUpdate=true;buildAnchors(w);dress(w);
  if(prev&&!still&&scrollY<innerHeight*.5){HEROES[w].drop.forEach((o,i)=>{o.userData.drop={i,ox:rnd(-3,3),oy:rnd(7,11),oz:rnd(-3,3),rx:rnd(-2,2),rz:rnd(-2,2)}});G.dropT=performance.now()+1300}}
 const c=new T.Color(bg||'#d8c29d');S.fog.color.copy(c);
 if(w==='kraft'){deskMat.color.copy(c);const hsl={};c.getHSL(hsl);const darkT=hsl.l<.3;hemi.intensity=darkT?.34:.42;hemi.color.set(0xfff4e6);hemi.groundColor.set(0x6b4a2a);lamp.intensity=darkT?3.4:2.6}
 else{deskMat.color.set(0xffffff);hemi.intensity=L.hemi;hemi.color.set(L.sky);hemi.groundColor.set(L.gnd);lamp.intensity=L.li}
 lamp.color.set(L.lamp);dust.material.color.set(L.dust);rim.color.set(RIM[w][0]);rim.intensity=RIM[w][1];RIMU.uRimC.value.set(RIM[w][0]);RIMU.uRimK.value=RIMK[w];deskMat.bumpMap=DESKS[w];deskMat.bumpScale=.014;deskMat.needsUpdate=true;if(G.fx)G.fxWorld(w);dust.material.opacity=w==='kraft'?.5:.7}
readTheme();new MutationObserver(()=>readTheme()).observe(document.body,{attributes:true,attributeFilter:['class']});
