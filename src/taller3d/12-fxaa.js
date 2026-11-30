/* FXAA ligero donde el lienzo no tiene antialias */
import { C, R, S, T } from './01-escena.js';
/* ---------- FXAA ligero: suaviza los bordes donde el lienzo no tiene antialias (táctil y lite) ----------
   La escena se dibuja en una textura (ya con tono ACES y sRGB) y un pase de pantalla completa la suaviza.
   En escritorio el lienzo ya trae MSAA y los efectos tienen el suyo, así que ahí no hace falta. */
let aa=null;
if(!(R.getContext().getContextAttributes()||{}).antialias){try{
 const rt=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,stencilBuffer:false});rt.texture.encoding=T.sRGBEncoding;rt.texture.generateMipmaps=false;
 const mat=new T.ShaderMaterial({uniforms:{tDiffuse:{value:rt.texture},uTx:{value:new T.Vector2(1,1)}},depthTest:false,depthWrite:false,toneMapped:false,
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 uTx;varying vec2 vUv;
   void main(){vec4 cM=texture2D(tDiffuse,vUv);const vec3 L=vec3(.299,.587,.114);
    float nw=dot(texture2D(tDiffuse,vUv+vec2(-1.,1.)*uTx).rgb,L),ne=dot(texture2D(tDiffuse,vUv+vec2(1.,1.)*uTx).rgb,L),
          sw=dot(texture2D(tDiffuse,vUv+vec2(-1.,-1.)*uTx).rgb,L),se=dot(texture2D(tDiffuse,vUv+vec2(1.,-1.)*uTx).rgb,L),m=dot(cM.rgb,L);
    float lo=min(m,min(min(nw,ne),min(sw,se))),hi=max(m,max(max(nw,ne),max(sw,se)));
    if(hi-lo<max(.0312,hi*.125)){gl_FragColor=cM;return;}   /* sin borde: se deja igual (más barato y no suaviza las texturas) */
    vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));float r=max((nw+ne+sw+se)*.03125,1./128.);
    d=clamp(d/(min(abs(d.x),abs(d.y))+r),-8.,8.)*uTx;
    vec3 a=.5*(texture2D(tDiffuse,vUv+d*(1./3.-.5)).rgb+texture2D(tDiffuse,vUv+d*(2./3.-.5)).rgb);
    vec3 b=a*.5+.25*(texture2D(tDiffuse,vUv-d*.5).rgb+texture2D(tDiffuse,vUv+d*.5).rgb);float lb=dot(b,L);
    gl_FragColor=vec4((lb<lo||lb>hi)?a:b,cM.a);}`});
 const q=new T.Mesh(new T.PlaneGeometry(2,2),mat);q.frustumCulled=false;const qs=new T.Scene();qs.add(q);
 aa={rt,mat,qs,qc:new T.OrthographicCamera(-1,1,1,-1,0,1),sz:new T.Vector2()}}catch(e){aa=null}}
function draw(){if(!aa){R.render(S,C);return}
 R.getDrawingBufferSize(aa.sz);if(aa.rt.width!==aa.sz.x||aa.rt.height!==aa.sz.y){aa.rt.setSize(aa.sz.x,aa.sz.y);aa.mat.uniforms.uTx.value.set(1/aa.sz.x,1/aa.sz.y)}
 R.setRenderTarget(aa.rt);R.render(S,C);R.setRenderTarget(null);R.render(aa.qs,aa.qc)}
export { draw };
