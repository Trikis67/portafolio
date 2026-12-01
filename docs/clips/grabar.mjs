// Graba un recorrido por una web con Chrome sin ventana: screencast (CDP) + codificación con MediaRecorder en el mismo Chrome.
// Uso: node grabar.mjs <recorrido.mjs> <salida sin extensión> [--inspect]
// El recorrido exporta: { url, w, h, pasos: async (r) => {...} }  con r.ev(js), r.espera(ms), r.clic(sel), r.mover(sel), r.scroll(dy, ms)
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const [, , recPath, salida, modo] = process.argv;
const rec = (await import(pathToFileURL(path.resolve(recPath)))).default;
const W = rec.w || 1280, Hh = rec.h || 800, PORT = 9340 + Math.floor(Math.random() * 50);
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const perfil = path.resolve(path.dirname(new URL(import.meta.url).pathname.slice(1)), 'perfil');
try { rmSync(perfil, { recursive: true, force: true }); } catch {}
mkdirSync(perfil, { recursive: true });
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${perfil}`, '--hide-scrollbars', '--no-first-run',
  '--autoplay-policy=no-user-gesture-required', `--window-size=${W},${Hh}`, 'about:blank'], { stdio: 'ignore' });
const dormir = ms => new Promise(r => setTimeout(r, ms));
let lista;
for (let i = 0; i < 40; i++) { try { lista = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); break; } catch { await dormir(250); } }
const pagina = lista.find(t => t.type === 'page');
const ws = new WebSocket(pagina.webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(), oyentes = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } else if (d.method) oyentes.forEach(f => f(d)); };
const cdp = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async js => { const r = await cdp('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'error en eval'); return r.result?.result?.value; };

await cdp('Page.enable'); await cdp('Runtime.enable');
await cdp('Emulation.setDeviceMetricsOverride', { width: W, height: Hh, deviceScaleFactor: 1, mobile: !!rec.movil });
if (rec.movil) await cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
// cursor falso (en headless no se dibuja el del sistema) que se mueve suave hasta cada elemento
const CURSOR = `(()=>{if(window.__cur)return;const c=document.createElement('div');c.id='__cur';c.style.cssText='position:fixed;left:0;top:0;width:22px;height:22px;z-index:2147483647;pointer-events:none;transition:transform .7s cubic-bezier(.4,0,.2,1);transform:translate(${W * .6}px,${Hh * .6}px)';
 c.innerHTML='<svg width="22" height="22" viewBox="0 0 22 22"><path d="M3 2l15 9-7 1.5L8 20z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
 document.documentElement.appendChild(c);window.__cur=c;
 window.__mv=(el)=>{const r=el.getBoundingClientRect();c.style.transform='translate('+(r.left+r.width/2-3)+'px,'+(r.top+r.height/2-2)+'px)'};
 window.__pulso=()=>{const p=document.createElement('div');const t=c.style.transform;p.style.cssText='position:fixed;left:0;top:0;width:34px;height:34px;margin:-14px 0 0 -14px;border-radius:50%;border:2px solid #c8561f;z-index:2147483646;pointer-events:none;transform:'+t+';transition:opacity .5s,scale .5s';document.documentElement.appendChild(p);requestAnimationFrame(()=>{p.style.opacity=0;p.style.scale=1.8});setTimeout(()=>p.remove(),600)}})()`;
await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `addEventListener('DOMContentLoaded',()=>{${CURSOR}})` });

const nav = async url => { const listo = new Promise(r => { const f = d => { if (d.method === 'Page.loadEventFired') { oyentes.splice(oyentes.indexOf(f), 1); r(); } }; oyentes.push(f); }); await cdp('Page.navigate', { url }); await listo; await ev(CURSOR); };
const sel = s => `(typeof ${JSON.stringify(s)}==='string'?document.querySelector(${JSON.stringify(s)}):null)`;
const r = {
  ev, nav, espera: dormir,
  mover: async (s) => { const ok = await ev(`(()=>{const e=${sel(s)};if(!e)return false;e.scrollIntoView({block:'nearest',behavior:'smooth'});return true})()`); if (!ok) throw new Error('no encuentro ' + s); await dormir(200); await ev(`__mv(${sel(s)})`); await dormir(720); },
  clic: async (s) => { await r.mover(s); await ev(`(()=>{__pulso();const e=${sel(s)};e.click()})()`); await dormir(350); },
  scroll: async (dy, ms = 1200) => { await ev(`(async()=>{const a=scrollY,t0=performance.now();await new Promise(f=>{const p=()=>{const k=Math.min(1,(performance.now()-t0)/${ms}),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;scrollTo(0,a+${dy}*e);k<1?requestAnimationFrame(p):f()};p()})})()`); await dormir(150); },
};

if (modo === '--inspect') { await nav(rec.url); await dormir(2500); console.log(JSON.stringify(await ev(rec.inspect || 'document.title'), null, 1));
  if (rec.shot) { const s = await cdp('Page.captureScreenshot', { format: 'webp', quality: 80 }); writeFileSync(rec.shot, Buffer.from(s.result.data, 'base64')); console.log('captura: ' + rec.shot); }
  proc.kill(); process.exit(0); }

// grabación
await nav(rec.url); await dormir(rec.antes || 2000);
const frames = []; let t0 = 0;
oyentes.push(d => { if (d.method === 'Page.screencastFrame') { const ts = d.params.metadata.timestamp * 1000; if (!t0) t0 = ts; frames.push({ t: ts - t0, b64: d.params.data }); cdp('Page.screencastFrameAck', { sessionId: d.params.sessionId }); } });
await cdp('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: W, maxHeight: Hh, everyNthFrame: 1 });
const inicio = Date.now();
await rec.pasos(r);
await dormir(600);
await cdp('Page.stopScreencast');
const dur = Date.now() - inicio;
console.log(`frames: ${frames.length}, duración: ${(dur / 1000).toFixed(1)} s`);

// codificar: página en blanco, se cargan los cuadros y se dibujan al ritmo real en un canvas grabado por MediaRecorder
await nav('about:blank');
await ev(`window.F=[]`);
for (let i = 0; i < frames.length; i += 20) {
  const lote = frames.slice(i, i + 20).map(f => ({ t: f.t, s: 'data:image/jpeg;base64,' + f.b64 }));
  await ev(`(async()=>{for(const f of ${JSON.stringify(lote)}){const b=await (await fetch(f.s)).blob();F.push({t:f.t,img:await createImageBitmap(b)})}return F.length})()`);
}
const kbps = rec.kbps || 1400;
const res = await ev(`(async()=>{const c=document.createElement('canvas');c.width=${rec.outW || W};c.height=${rec.outH || Hh};const g=c.getContext('2d');document.body.appendChild(c);
 const st=c.captureStream(30);
 const tipos=['video/mp4;codecs=avc1.4d0028','video/webm;codecs=vp9','video/webm'];const tipo=tipos.find(t=>MediaRecorder.isTypeSupported(t));
 const mr=new MediaRecorder(st,{mimeType:tipo,videoBitsPerSecond:${kbps}*1000});const parts=[];mr.ondataavailable=e=>e.data.size&&parts.push(e.data);
 const fin=new Promise(r=>mr.onstop=r);const total=F[F.length-1].t+400;
 g.drawImage(F[0].img,0,0,c.width,c.height);mr.start();const a=performance.now();let i=0;
 await new Promise(r=>{const paso=()=>{const t=performance.now()-a;while(i+1<F.length&&F[i+1].t<=t)i++;g.drawImage(F[i].img,0,0,c.width,c.height);if(t<total)setTimeout(paso,1000/60);else r()};paso()});
 mr.stop();await fin;const blob=new Blob(parts,{type:tipo});const u=new Uint8Array(await blob.arrayBuffer());let s='';for(let k=0;k<u.length;k+=32768)s+=String.fromCharCode(...u.subarray(k,k+32768));
 return {tipo,b64:btoa(s)}})()`);
const ext = res.tipo.startsWith('video/mp4') ? 'mp4' : 'webm';
writeFileSync(`${salida}.${ext}`, Buffer.from(res.b64, 'base64'));
console.log(`${salida}.${ext}  ${(Buffer.from(res.b64, 'base64').length / 1024).toFixed(0)} KB  (${res.tipo})`);
// póster: primer cuadro
writeFileSync(`${salida}-poster.jpg`, Buffer.from(frames[0].b64, 'base64'));
proc.kill(); process.exit(0);
