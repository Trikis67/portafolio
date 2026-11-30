/* Sombras de contacto y contorno de luz */
import { G } from './estado.js';
import { C, R, S, T } from './01-escena.js';
import { tex, texs } from './02-materiales.js';
import { deskMat } from './03-mesa.js';
import { HEROES, RIMU, tools, world } from './04-objetos.js';
import { DECO, VAR } from './05-mundos.js';
import { WEAR, dress } from './06-guardian.js';
/* sombras de contacto: una mancha suave bajo cada objeto, que se aclara cuando el objeto se levanta */
const blobTex=tex(128,128,(g,w)=>{const gr=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);gr.addColorStop(0,'rgba(0,0,0,.6)');gr.addColorStop(.55,'rgba(0,0,0,.22)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,w)});
const blobM=()=>new T.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false,opacity:.85});
world.updateMatrixWorld(true);{const bb=new T.Box3(),bs=new T.Vector3(),bc=new T.Vector3();
 tools.forEach(o=>{if(!o.parent)return;bb.setFromObject(o);bb.getSize(bs);if(!isFinite(bs.x)||bs.x<.05)return;const m=new T.Mesh(new T.PlaneGeometry(1,1),blobM());m.rotation.x=-Math.PI/2;
  m.scale.set(bs.x*1.25+.35,bs.z*1.25+.35,1);bb.getCenter(bc);o.parent.worldToLocal(bc);m.position.set(bc.x,.013,bc.z);m.renderOrder=-1;o.parent.add(m);o.userData.blob=m;o.userData.bo=[bc.x-o.position.x,bc.z-o.position.z]})}
G.mBlob=new T.Mesh(new T.PlaneGeometry(2.2,2.2),blobM());G.mBlob.rotation.x=-Math.PI/2;G.mBlob.renderOrder=-1;world.add(G.mBlob);
/* contorno de luz: las figuras sólidas reciben un borde iluminado (fresnel) del color del mundo; la mesa, papeles y pantallas no */
function patchRim(mt){if(!mt||!mt.isMeshStandardMaterial||mt.map||mt.transparent||mt===deskMat||mt.userData.rim)return;mt.userData.rim=1;
 mt.onBeforeCompile=sh=>{sh.uniforms.uRimC=RIMU.uRimC;sh.uniforms.uRimK=RIMU.uRimK;sh.fragmentShader='uniform vec3 uRimC;\nuniform float uRimK;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',
  '#include <emissivemap_fragment>\n{float fr=1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);totalEmissiveRadiance+=uRimC*uRimK*pow(fr,3.0)*(1.0-.65*metalnessFactor);}')};mt.needsUpdate=true}
S.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(patchRim)});
Object.values(HEROES).forEach(h=>h.g.visible=true);Object.values(DECO).forEach(gs=>gs.forEach(g=>g.visible=true));Object.values(VAR).forEach(o=>Object.values(o).forEach(g=>g&&(g.visible=true)));Object.values(WEAR).forEach(o=>Object.values(o).forEach(g=>g.visible=true));try{R.compile(S,C)}catch(e){}dress(G.worldName);texs.forEach(x=>{try{R.initTexture&&R.initTexture(x)}catch(e){}});
Object.entries(HEROES).forEach(([k,h])=>h.g.visible=k===G.worldName);
