/* Página: modales, menú, estado en vivo, mundos, terminal, cursor, formulario, galería Doom */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const coarse=matchMedia('(hover:none),(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
function toast(t){let d=$('#toast');if(!d){d=document.createElement('div');d.id='toast';document.body.append(d)}d.textContent=t;d.classList.add('on');clearTimeout(d._t);d._t=setTimeout(()=>d.classList.remove('on'),2200)}

const FL=$('#flash'),CAP=$('#cap'),cap=t=>{if(CAP.textContent!==t)CAP.textContent=t};
/* Typing */
const roles=["Desarrollador web","Tiendas y catálogos con WhatsApp","Estudiante de Ingeniería en Ciencias y Sistemas"];let ri=0,ci=0,del=false;const tEl=$('#typing');
(function type(){const r=roles[ri];tEl.textContent=r.slice(0,del?--ci:++ci);let s=del?40:80;
 if(!del&&ci===r.length){s=1800;del=true}else if(del&&ci===0){del=false;ri=(ri+1)%roles.length;s=400}setTimeout(type,s)})();

/* Modales */
const MD={olorosos:['Olorosos · perfumes originales y decants','Tienda de perfumes originales en frasco completo o en decant de 5 o 10 ml. Catálogo con filtros por tipo, categoría, marca, público, aroma y precio; lanzamientos destacados con cuenta regresiva; perfumes agotados con aviso por correo, y un carrito que arma el pedido y lo envía por WhatsApp. Hecha con Vite y Supabase, publicada en GitHub Pages.',['JavaScript','Vite','Supabase','GitHub Pages','WhatsApp','WebP']],
 tk:['Tk Play · reproductor de música de escritorio','App de escritorio hecha con Electron y TypeScript para Windows, macOS y Linux. Tiene dos motores: el reproductor oficial de YouTube Music en una ventana oculta (con tu cuenta, historial y Premium) y el SDK oficial de Spotify Premium, que reproduce dentro de la app gracias al Electron de castlabs firmado para Widevine (VMP). La interfaz es propia, estilo hi-fi vintage: toma los colores de cada carátula, tiene visualizador, letras sincronizadas (LRCLIB y YouTube Music), ecualizador de 10 bandas y una tienda con más de 100 temas, mods, mascotas y extensiones, con una API para crear y publicar los tuyos. Se integra con Discord, las teclas multimedia y la bandeja del sistema.',['Electron','TypeScript','Spotify Web Playback SDK','YouTube Music','Widevine (castlabs)','Web Audio','LRCLIB']],
 radar:['Triki Radar · licitaciones públicas con IA','Aplicación web hecha con Next.js 16, TypeScript y Supabase. Un recolector baja los datos abiertos de Guatecompras dos veces al día con GitHub Actions, guarda una huella de cada licitación y, cuando cambia, compara campo por campo para explicar qué cambió. Cada empresa llena su perfil (qué vende, zonas y montos) y ve solo las licitaciones que le sirven, con un puntaje estimado. Cuando la persona sube las bases en PDF, la IA de Claude extrae monto, cierre, visita técnica, requisitos y garantías con la página de cada dato, y califica el encaje por criterios con reglas fijas para no inventar números. Tiene entrada sin contraseña, reglas de seguridad por empresa (RLS), límite de usos de IA al día y 17 pruebas automáticas.',['Next.js 16','React 19','TypeScript','Supabase','API de Claude','zod','GitHub Actions','Vercel']],
 agenda:['Agenda de citas por WhatsApp','Bot hecho en Node.js con la API oficial de WhatsApp (Meta) y Google Calendar. El cliente escribe "hola", elige servicio, día y hora con números, y la cita queda en el calendario del encargado. Si el encargado bloquea un horario en su calendario, el bot ya no lo ofrece. Avisa al encargado de cada cita nueva o cancelada y manda un recordatorio al cliente antes de la cita. Todo el negocio (nombre, horario, servicios y duración) se cambia en un solo archivo.',['Node.js','Express','WhatsApp Cloud API','Google Calendar API','Luxon','node-cron']],
 opt:['Optimizador para Windows','App de escritorio hecha con Tauri 2: la interfaz es HTML, CSS y JavaScript y el motor está en Rust. Mide el rendimiento en tiempo real, analiza el disco con un mapa tipo WizTree, limpia archivos temporales y cachés, y aplica ajustes de juegos, sistema, privacidad y servicios con ayudas (?) y recomendaciones según tu equipo. Guarda un respaldo en %LOCALAPPDATA% para deshacerlo todo. La versión 0.3 trae la identidad de Trikis, un instalador propio en español que la abre como administrador, una sección de Salud del sistema (puntaje, SMART de los discos, batería, pantallazos azules, DISM y SFC), limpieza de drivers viejos del DriverStore, guía de errores de dispositivos, historial de todo lo que hace la app y ajustes para PCs de bajos recursos. Versión actual: v0.3.',['Tauri 2','Rust','JavaScript','sysinfo + PDH','PowerShell','winget','NSIS']],
 admin:['Panel de administración','Zona privada de Olorosos para dar de alta y editar perfumes: fotos, marca, precio, mililitros y colores; familias olfativas copiadas desde Fragrantica con un marcador del navegador; destacados con cuenta regresiva y la lista de correos de "Avísame cuando llegue". Todo vive en Supabase con reglas de seguridad, así que la tienda se actualiza sin tocar código.',['Supabase','JavaScript','Storage de fotos','Fragrantica']]};
function openModal(k){const d=MD[k];$('#mt').textContent=d[0];$('#md').textContent=d[1];$('#mg').innerHTML=d[2].map(t=>`<span class="tg">${t}</span>`).join('');$('#pm').classList.add('open')}
function openCv(){const f=$('#cvf'),ok=!/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)&&navigator.pdfViewerEnabled!==false;
 $('#cvm').classList.add('open');f.style.display=ok?'block':'none';$('#cvn').style.display=ok?'none':'block';if(ok&&!f.src.includes('.pdf'))f.src='Gabriel-Solis-CV.pdf'}
function closeAll(){$$('.mo').forEach(m=>m.classList.remove('open'))}
$$('.mo').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)closeAll()}));
$$('[data-cv]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openCv()}));
addEventListener('keydown',e=>{if(e.key==='Escape'){closeAll();$('#pop').classList.remove('on')}});

/* Menú, volver arriba, panel */
$('#menu').onclick=()=>$('#links').classList.toggle('open');$$('#links a').forEach(a=>a.onclick=()=>$('#links').classList.remove('open'));
$('#top').onclick=()=>scrollTo({top:0,behavior:'smooth'});
$('#st').onclick=e=>{e.stopPropagation();$('#pop').classList.toggle('on')};$('#pop').onclick=e=>e.stopPropagation();document.onclick=()=>$('#pop').classList.remove('on');

/* Estado en vivo */
const t0=Date.now(),p2=n=>String(n).padStart(2,'0');
function tick(){if(document.hidden)return;const s=Math.floor((Date.now()-t0)/1e3),h=Math.floor(s/3600),m=Math.floor(s%3600/60),u=(h?p2(h)+':':'')+p2(m)+':'+p2(s%60),t=new Date().toLocaleTimeString('es-GT');
 [['#tm',t],['#tm2',t],['#up',u],['#up2',u]].forEach(([i,v])=>$(i).textContent=v)}tick();setInterval(tick,1000);
const ago=d=>{const m=Math.floor((Date.now()-new Date(d))/6e4);return m<1?'hace segundos':m<60?`hace ${m} min`:m<1440?`hace ${Math.floor(m/60)} h`:`hace ${Math.floor(m/1440)} d`};
const EV={PushEvent:'hizo push a',CreateEvent:'creó',PublicEvent:'hizo público',WatchEvent:'marcó con estrella',IssuesEvent:'actualizó un issue en',PullRequestEvent:'abrió un pull request en',ForkEvent:'hizo fork de',IssueCommentEvent:'comentó en'};
async function gh(){if(document.hidden)return;const feeds=$$('.feed');
 try{const r=await fetch('https://api.github.com/users/Trikis67/events/public');if(!r.ok)throw 0;const ev=await r.json();
  feeds.forEach(f=>{f.replaceChildren();if(!ev.length){f.innerHTML='<p>Sin actividad pública reciente.</p>';return}
   ev.slice(0,6).forEach(e=>{const p=document.createElement('p'),a=document.createElement('b'),b=document.createElement('b');a.textContent=e.actor?.login||'Trikis67';b.textContent=e.repo?.name||'';
    p.append(a,` ${EV[e.type]||'interactuó con'} `,b,` · ${ago(e.created_at)}`);f.append(p)})})}
 catch{feeds.forEach(f=>f.innerHTML='<p>No se pudo cargar la actividad de GitHub en este momento.</p>')}}
gh();setInterval(gh,3e5);

/* Reveal + barras */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('show');e.target.querySelectorAll('[data-f]').forEach(b=>b.style.width=b.dataset.f+'%');io.unobserve(e.target)}}),{threshold:0,rootMargin:'0px 0px -8% 0px'});
$$('.reveal').forEach(el=>io.observe(el));
/* Scrollspy (modo scroll normal) */
const links=$$('#links a'),spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(l=>l.classList.toggle('on',l.hash==='#'+(e.target.dataset.cap||e.target.id)))}),{rootMargin:'-40% 0px -55% 0px'});
$$('section[id]').forEach(s=>spy.observe(s));

{let tv=false;addEventListener('scroll',()=>{const v=scrollY>400;if(v!==tv){tv=v;$('#top').classList.toggle('v',v)}},{passive:true})}

/* Temas (se recuerdan entre visitas; el modo secreto no) */
function setTheme(n){if(window.playIntro&&!reduced&&!LITE&&n!=='love'&&!document.documentElement.classList.contains('bb')){playIntro(n,()=>_setTheme(n));return}const w=$('#world');if(!w||reduced||LITE||document.documentElement.classList.contains('bb'))return _setTheme(n);w.classList.remove('flip');void w.offsetWidth;w.classList.add('flip');setTimeout(()=>_setTheme(n),450);setTimeout(()=>w.classList.remove('flip'),1000)}
function _setTheme(n){document.body.className=(n==='default'?'':'theme-'+n)+(coarse||!window.SEEN?'':' cc');
 try{if(n!=='love')localStorage.setItem('gsTheme',n)}catch(e){}
 const m=document.querySelector('meta[name=theme-color]');if(m)m.content=getComputedStyle(document.body).getPropertyValue('--bg').trim()||'#1a1916';
 window.NAVrefresh&&NAVrefresh()}
try{const sv=localStorage.getItem('gsTheme');if(['night','retro','cyber','kraft','cine','pc','hacker','oeste'].includes(sv))document.body.className='theme-'+sv;else if(sv==='default')document.body.className='';else document.body.className='theme-kraft'}catch(e){document.body.className='theme-kraft'}
const m0=document.querySelector('meta[name=theme-color]');if(m0)m0.content=getComputedStyle(document.body).getPropertyValue('--bg').trim()||'#d8c29d';
/* Selector de mundos: cada uno cambia colores, papeles, escena 3D e intro */
{const W=[['kraft','🔧','Taller','Madera, corcho y papel kraft'],['cine','🎬','Cine','Terciopelo, dorado y película'],['pc','💾','Computadora','Ventanas y papel de impresora'],['hacker','💻','Hacker','Terminal verde sobre negro'],['oeste','🤠','Oeste','Madera, cuero y polvo del desierto']];
 const pk=document.createElement('div');pk.id='wpick';pk.setAttribute('role','menu');pk.innerHTML='<b>Elige un mundo</b>'+W.map(([k,i,n,d])=>`<button type="button" role="menuitemradio" data-w="${k}"><i>${i}</i><span><strong>${n}</strong><small>${d}</small></span></button>`).join('');document.body.append(pk);
 const cur=()=>(document.body.className.match(/theme-(\w+)/)||[,'default'])[1],mark=()=>pk.querySelectorAll('button').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.w===cur())));
 $('#thm').onclick=e=>{e.stopPropagation();mark();pk.classList.toggle('on')};
 pk.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;pk.classList.remove('on');if(b.dataset.w!==cur())setTheme(b.dataset.w)});
 document.addEventListener('click',()=>pk.classList.remove('on'));addEventListener('keydown',e=>{if(e.key==='Escape')pk.classList.remove('on')})}
/* "te amo": abre nuestro universo (amor.js se carga solo en ese momento); si no carga, queda el modo romántico de antes */
function love(){if(window.loveOpen)return loveOpen();const s=document.createElement('script');s.src='amor.js?v=4';s.onload=()=>window.loveOpen?loveOpen():loveOld();s.onerror=loveOld;document.head.append(s)}
function loveOld(){import('./amor-seccion.js').then(m=>{m.ponerSeccionAmor();loveOn()}).catch(()=>{})}
function loveOn(){const o=$('#lo');o.classList.add('on');setTimeout(()=>{setTheme('love');setTimeout(()=>o.classList.remove('on'),600);
 const nh=LITE?14:30;for(let i=0;i<nh;i++)setTimeout(()=>{const h=document.createElement('div');h.className='hp';h.textContent='❤️';h.style.left=Math.random()*100+'vw';h.style.animationDuration=3+Math.random()*2+'s';document.body.append(h);setTimeout(()=>h.remove(),5e3)},i*150)},1000)}

/* Formulario de contacto */
(function(){const n=$('#cfn'),m=$('#cfm');if(n&&m){const txt=()=>`Hola Gabriel, soy ${n.value.trim()||'(sin nombre)'}. ${m.value.trim()||'Vi tu portafolio y me gustaría conversar.'}`;
 $('#cfw').onclick=()=>window.open('https://wa.me/50234405335?text='+encodeURIComponent(txt()),'_blank','noopener');
 $('#cfe').onclick=()=>{location.href='mailto:gabrielsolis8002@icloud.com?subject='+encodeURIComponent('Contacto desde tu portafolio')+'&body='+encodeURIComponent(txt())}}
 $('#cpy').onclick=async()=>{try{await navigator.clipboard.writeText('gabrielsolis8002@icloud.com');toast('Correo copiado ✔')}catch(e){toast('No se pudo copiar')}}})();

/* Terminal */
const out=$('#out'),ti=$('#ti'),tb=$('#tb'),term=$('#term');
function openTerm(){term.classList.remove('min');setTimeout(()=>ti.focus(),60)}
term.classList.add('min');
$('#ttg').onclick=()=>term.classList.toggle('min');
term.addEventListener('wheel',e=>{e.preventDefault();tb.scrollTop+=e.deltaY},{passive:false});
addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)&&!document.body.classList.contains('doomon')){e.preventDefault();openTerm()}});
const add=(h,c='tr')=>{const p=document.createElement('p');p.className=c;p.innerHTML=h;out.append(p);while(out.children.length>80)out.firstChild.remove();tb.scrollTop=tb.scrollHeight};
const CMD={help:`Comandos: ${['about','doom','intro','bigbang','matrix','theme','status','github','cv','clear'].map(c=>`<span class="tc">${c}</span>`).join(', ')}`,
 about:'Luis Gabriel Solís García — Estudiante de Ingeniería en Ciencias y Sistemas en USAC.',
 github:'<a href="https://github.com/Trikis67" target="_blank" rel="noopener" style="color:var(--accent);text-decoration:underline">github.com/Trikis67</a>',
 cv:'<a href="#" data-cv2 style="color:var(--accent);text-decoration:underline">Ver Gabriel-Solis-CV.pdf</a>',
 status:'Panel en la sección <span class="tc">#status</span> y en el botón flotante ⚡.'};
ti.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const raw=ti.value.trim(),v=raw.toLowerCase();if(!v)return;
 add(`<span class="tu">guest@gabrielsolis:~$</span> ${raw.replace(/</g,'&lt;')}`,'');const [c,a]=v.split(/\s+/);
 if(v==='te amo'){love();add('❤️ Modo Romántico Activado.','tr')}
 else if(v==='clear')out.innerHTML='';
 else if(c==='theme'){if(['kraft','cine','pc','hacker','oeste','default','retro','cyber','night'].includes(a)){setTheme(a);add(`Mundo cambiado a '${a}'.`)}else add('Uso: theme &lt;kraft|cine|pc|hacker|oeste&gt; (también: default, retro, cyber, night)')}
 else if(v==='doom'){add('Cargando la galería… <b>que no te alcancen los bugs</b>.');setTimeout(()=>window.doomOpen&&doomOpen(),350)}
 else if(v==='intro'){add('Subiendo la persiana del taller...');setTimeout(()=>{location.search='?intro'},400)}
 else if(v==='bigbang'){add('Reiniciando el universo...');window.bigBang&&window.bigBang()}
 else if(v==='matrix'){add('Entrando en la Matrix...','mx');let n=0;const iv=setInterval(()=>{add(Array.from({length:25},()=>'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*'[Math.random()*40|0]).join(' '),'mx');if(++n>20){clearInterval(iv);add('Conexión Matrix finalizada.')}},80)}
 else if(CMD[v]){add(CMD[v]);const l=out.querySelector('[data-cv2]:not([data-b])');if(l){l.dataset.b=1;l.onclick=ev=>{ev.preventDefault();openCv()}}}
 else add(`Comando no reconocido: '${raw.replace(/</g,'&lt;')}'. Escribe 'help' para ayuda.`,'tr" style="color:#ff5f56');
 ti.value='';tb.scrollTop=tb.scrollHeight});

/* La escena 3D de fondo (el taller) vive en taller3d.js */

/* ===== Cursor ===== */
(function(){if(coarse)return;const d=$('#cd'),r=$('#cr');let x=innerWidth/2,y=innerHeight/2,rx=x,ry=y,seen=false,raf=0;
 function f(){rx+=(x-rx)*.18;ry+=(y-ry)*.18;r.style.transform=`translate3d(${rx}px,${ry}px,0)`;raf=(Math.abs(x-rx)+Math.abs(y-ry)>.3)?requestAnimationFrame(f):0}
 addEventListener('mousemove',e=>{x=e.clientX;y=e.clientY;if(!seen){seen=true;window.SEEN=true;document.body.classList.add('cc');rx=x;ry=y;d.style.visibility=r.style.visibility='visible'}d.style.transform=`translate3d(${x}px,${y}px,0)`;if(!raf)raf=requestAnimationFrame(f)},{passive:true});
 document.documentElement.addEventListener('mouseleave',()=>d.style.visibility=r.style.visibility='hidden');
 document.documentElement.addEventListener('mouseenter',()=>{if(seen)d.style.visibility=r.style.visibility='visible'});
 document.addEventListener('mouseover',e=>r.classList.toggle('h',!!e.target.closest('a,button,input,textarea,[data-tilt],[data-mag]')))})();

/* ===== Comandos rápidos ===== */
(function(){
 $$('[data-q]').forEach(b=>b.addEventListener('click',()=>{const q=b.dataset.q;
  if(q==='bigbang')window.bigBang&&window.bigBang();
  else if(q==='intro')location.search='?intro';
  else if(q.startsWith('theme ')){setTheme(q.slice(6));toast('Tema: '+q.slice(6))}
  else{openTerm();setTimeout(()=>{ti.value=q;ti.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))},250)}}))})();

/* ===== GALERÍA 3D: raycaster en primera persona (estilo Doom) con mis proyectos colgados en las paredes ===== */
(function(){
 const wrap=$('#gw'),cv=$('#gc');if(!wrap||!cv)return;
 const ctx=cv.getContext('2d'),LOW=LITE||TOUCH,RW=LOW?320:480,RH=LOW?180:270;cv.width=RW;cv.height=RH;ctx.imageSmoothingEnabled=false;
 const MAP=["1112111111113111", "1000000010000001", "1011111010111101", "1000000000100001", "1011101111101111", "1010001000000001", "1010111011111101", "1000100000000001", "1110101111110111", "1000100000000001", "1011111011101101", "1000000010000001", "1011110111111011", "1000000000000001", "1115111111114111"];
 const grid=MAP.map(r=>[...r].map(Number)),FOV=.66;
 const POST={
  2:{t:'La tienda',s:'Olorosos · perfumes',i:'🧴',a:()=>openModal('olorosos')},
  3:{t:'El panel',s:'Administración con Supabase',i:'⚙️',a:()=>openModal('admin')},
  4:{t:'Tu orden',s:'Arma tu proyecto',i:'🧾',a:()=>{window.doomClose&&doomClose();window.NAVgo&&NAVgo('orden')}},
  5:{t:'Contacto',s:'¿Hablamos? Escríbeme',i:'✉️',a:()=>{window.doomClose&&doomClose();window.NAVgo&&NAVgo('contact')}}};
 const BUGS0=[[13.5, 1.5], [7.5, 3.5], [13.5, 5.5], [3.5, 7.5], [9.5, 9.5], [13.5, 9.5], [1.5, 13.5], [7.5, 13.5]];
 const $g=s=>wrap.querySelector(s),elK=$g('#gk'),elN=$g('#gn'),elH=$g('#gh'),elP=$g('#gp'),ov=$g('#go'),elT=$g('#gt'),elD=$g('#gd'),btn=$g('#gb');
 /* ---------- texturas generadas por código ---------- */
 const mk=(n,draw)=>{const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);return c};
 let brick,bug,ptex={};
 function lines(g,txt,x,y,w,lh){const ws=txt.split(' ');let l='';for(const w1 of ws){const t=l?l+' '+w1:w1;if(g.measureText(t).width>w&&l){g.fillText(l,x,y);y+=lh;l=w1}else l=t}g.fillText(l,x,y)}
 function build(){
  brick=mk(64,(g,n)=>{g.fillStyle='#6b4a2f';g.fillRect(0,0,n,n);g.fillStyle='#3a2615';for(let y=0;y<n;y+=16){g.fillRect(0,y,n,2);const o=(y/16)%2?0:16;for(let x=o;x<n+16;x+=32)g.fillRect(x,y,2,16)}
   for(let i=0;i<300;i++){g.fillStyle=Math.random()<.5?'rgba(0,0,0,'+Math.random()*.14+')':'rgba(255,215,160,'+Math.random()*.1+')';g.fillRect(Math.random()*n,Math.random()*n,2,2)}});
  bug=mk(64,(g)=>{g.lineWidth=2.5;g.strokeStyle='#14210a';const seg=[[14,44,9],[25,44,10],[37,43,11],[49,41,12]];
   seg.forEach((s,i)=>{g.fillStyle=i%2?'#6f9a3a':'#86b64a';g.beginPath();g.arc(s[0],s[1],s[2],0,7);g.fill();g.stroke()});
   g.fillStyle='#c4573a';g.beginPath();g.arc(53,34,10,0,7);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(56,31,3.6,0,7);g.arc(49,31,3.2,0,7);g.fill();g.fillStyle='#000';g.beginPath();g.arc(57,31,1.6,0,7);g.arc(50,31,1.4,0,7);g.fill();
   g.beginPath();g.moveTo(50,25);g.lineTo(46,14);g.moveTo(56,25);g.lineTo(60,14);g.stroke();
   g.strokeStyle='#14210a';for(let x=16;x<=48;x+=11){g.beginPath();g.moveTo(x,52);g.lineTo(x-2,60);g.stroke()}});
  Object.keys(POST).forEach(k=>{const p=POST[k];ptex[k]=mk(128,(g,n)=>{g.fillStyle='#e6d2a6';g.fillRect(0,0,n,n);g.strokeStyle='#5a3a1a';g.lineWidth=5;g.strokeRect(4,4,n-8,n-8);g.lineWidth=1.5;g.strokeRect(11,11,n-22,n-22);
   g.textAlign='center';g.fillStyle='#2b1d10';g.font='40px serif';g.fillText(p.i,n/2,56);g.font="18px 'Alfa Slab One',Georgia,serif";g.fillText(p.t,n/2,80);
   g.font="11px 'Alegreya Sans',Arial,sans-serif";g.fillStyle='#4a3520';lines(g,p.s,n/2,96,98,12);g.font='10px monospace';g.fillStyle='#9c4a1a';g.fillText('[ E ] abrir',n/2,n-16)})});
 }
 build();try{document.fonts&&document.fonts.ready.then(()=>{build();if(!playing)render()})}catch(e){}
 /* ---------- estado ---------- */
 const P={x:1.5,y:1.5,a:0,hp:100,kills:0};let bugs=[],playing=false,active=false,onscreen=false,cool=0,flash=0,recoil=0,hurt=0,last=performance.now(),zb=new Float32Array(RW),cC=0,cD=99,keys={},ended=false;
 function setAct(v){active=v;document.body.classList.toggle("gplay",!!(v&&playing))}
 const solid=(x,y)=>{const g=grid[y|0];return !g||g[x|0]!==0};
 function reset(){P.x=1.5;P.y=1.5;P.a=0;P.hp=100;P.kills=0;bugs=BUGS0.map((b,i)=>({x:b[0],y:b[1],hp:2,alive:true,ph:i*1.7}));cool=flash=recoil=hurt=0;ended=false;hud()}
 function hud(){elK.textContent=P.kills;elN.textContent=BUGS0.length;elH.textContent=Math.max(0,Math.round(P.hp))}
 const here=P;wrap._p=P;
 function tryMove(nx,ny){const r=.24;if(!solid(nx+(nx>P.x?r:-r),P.y)&&!solid(nx+(nx>P.x?r:-r),P.y+r)&&!solid(nx+(nx>P.x?r:-r),P.y-r))P.x=nx;if(!solid(P.x,ny+(ny>P.y?r:-r))&&!solid(P.x+r,ny+(ny>P.y?r:-r))&&!solid(P.x-r,ny+(ny>P.y?r:-r)))P.y=ny}
 /* ---------- render ---------- */
 const gf=ctx.createLinearGradient(0,RH/2,0,RH);gf.addColorStop(0,'#0d0905');gf.addColorStop(1,'#3b2a17');
 const gc=ctx.createLinearGradient(0,0,0,RH/2);gc.addColorStop(0,'#1b130a');gc.addColorStop(1,'#0d0905');
 function render(){
  ctx.fillStyle=gc;ctx.fillRect(0,0,RW,RH/2);ctx.fillStyle=gf;ctx.fillRect(0,RH/2,RW,RH/2);
  const dx=Math.cos(P.a),dy=Math.sin(P.a),px=-dy*FOV,py=dx*FOV;
  for(let x=0;x<RW;x++){
   const cx=2*x/RW-1,rx=dx+px*cx,ry=dy+py*cx;let mx=P.x|0,my=P.y|0;
   const ddx=rx===0?1e30:Math.abs(1/rx),ddy=ry===0?1e30:Math.abs(1/ry);let sx,sy,sdx,sdy;
   if(rx<0){sx=-1;sdx=(P.x-mx)*ddx}else{sx=1;sdx=(mx+1-P.x)*ddx}
   if(ry<0){sy=-1;sdy=(P.y-my)*ddy}else{sy=1;sdy=(my+1-P.y)*ddy}
   let side=0,cell=1;
   for(let i=0;i<48;i++){if(sdx<sdy){sdx+=ddx;mx+=sx;side=0}else{sdy+=ddy;my+=sy;side=1}const r=grid[my];cell=r?r[mx]:1;if(cell!==0)break}
   const d=Math.max(.05,side===0?sdx-ddx:sdy-ddy);let wx=side===0?P.y+d*ry:P.x+d*rx;wx-=Math.floor(wx);
   const tex=cell===1?brick:ptex[cell]||brick,tw=tex.width;let tx=(wx*tw)|0;if((side===0&&rx>0)||(side===1&&ry<0))tx=tw-tx-1;
   const lh=Math.min(RH*6,RH/d),y0=(RH-lh)/2;
   ctx.drawImage(tex,tx,0,1,tw,x,y0,1,lh);
   const sh=Math.min(.88,d/10)+(side?.16:0);ctx.fillStyle='rgba(8,5,2,'+sh.toFixed(3)+')';ctx.fillRect(x,y0,1,lh);
   zb[x]=d;if(x===RW>>1){cC=cell;cD=d}
  }
  /* bugs (sprites ordenados de lejos a cerca) */
  const inv=1/(px*dy-dx*py),list=[];
  bugs.forEach(b=>{if(!b.alive)return;const sx=b.x-P.x,sy=b.y-P.y;b.tx=inv*(dy*sx-dx*sy);b.ty=inv*(-py*sx+px*sy);list.push(b)});
  list.sort((a,b)=>b.ty-a.ty);
  for(const b of list){if(b.ty<.25)continue;
   const scr=(RW/2)*(1+b.tx/b.ty),sz=Math.min(RH*2,Math.abs(RH/b.ty)*.62)|0,yb=RH/2+RH/(2*b.ty)-sz*(.04*Math.sin(b.ph*3)),x0=scr-sz/2;
   ctx.globalAlpha=Math.max(.3,1-b.ty/11);
   for(let s=Math.max(0,x0|0);s<Math.min(RW,x0+sz);s++){if(zb[s]>b.ty)ctx.drawImage(bug,(((s-x0)/sz)*64)|0,0,1,64,s,yb-sz,1,sz)}
   ctx.globalAlpha=1}
  /* efectos de pantalla */
  if(hurt>0){ctx.fillStyle='rgba(180,20,10,'+(hurt*.45).toFixed(2)+')';ctx.fillRect(0,0,RW,RH)}
  if(flash>0){ctx.fillStyle='rgba(255,230,160,'+(flash*5).toFixed(2)+')';ctx.beginPath();ctx.arc(RW/2,RH-34,26,0,7);ctx.fill()}
  /* mira y arma */
  ctx.strokeStyle='rgba(255,240,200,.9)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(RW/2-5,RH/2);ctx.lineTo(RW/2-2,RH/2);ctx.moveTo(RW/2+2,RH/2);ctx.lineTo(RW/2+5,RH/2);ctx.moveTo(RW/2,RH/2-5);ctx.lineTo(RW/2,RH/2-2);ctx.moveTo(RW/2,RH/2+2);ctx.lineTo(RW/2,RH/2+5);ctx.stroke();
  const ox=RW/2+Math.sin(performance.now()/260)*(keys.moving?3:0),oy=RH-recoil*8+(keys.moving?Math.abs(Math.sin(performance.now()/260))*3:0);
  ctx.fillStyle='#1c1306';ctx.fillRect(ox-9,oy-30,18,30);ctx.fillStyle='#b8862f';ctx.fillRect(ox-6,oy-34,12,10);ctx.fillStyle='#d19a3c';ctx.fillRect(ox-4,oy-36,8,4);ctx.fillStyle='#3a2a18';ctx.fillRect(ox-12,oy-6,24,8)
 }
 /* ---------- lógica ---------- */
 function fire(){if(!playing||cool>0)return;cool=.3;flash=.07;recoil=1;
  let best=null,bd=99;for(const b of bugs){if(!b.alive||b.ty===undefined||b.ty<.25)continue;if(Math.abs(b.tx)<.34*b.ty+.12&&b.ty<bd&&b.ty<zb[RW>>1]+.35){best=b;bd=b.ty}}
  if(best){best.hp--;best.hit=.15;if(best.hp<=0){best.alive=false;P.kills++;hud();if(P.kills>=BUGS0.length)end(true)}}}
 function use(){if(!playing)return;if(cC>=2&&cD<2.1&&POST[cC]){try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}setAct(false);POST[cC].a()}}
 function end(win){playing=false;ended=true;document.body.classList.remove("gplay");try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}
  elT.textContent=win?'🎉 Todos los bugs eliminados':'💥 Bug en producción';elD.textContent=win?'Deploy exitoso. La galería queda limpia.':'Los bugs te alcanzaron. Inténtalo otra vez.';btn.textContent=win?'↻ Jugar de nuevo':'↻ Reintentar';ov.classList.remove('hide')}
 function start(){if(ended||!bugs.length)reset();ov.classList.add('hide');playing=true;setAct(true);wrap.focus({preventScroll:true});
  if(!TOUCH&&cv.requestPointerLock){try{const r=cv.requestPointerLock();r&&r.catch&&r.catch(()=>{})}catch(e){}}}
 btn.onclick=start;reset();
 window.doomStart=()=>start();window.doomStop=()=>{if(!playing)return;playing=false;setAct(false);try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}ov.classList.remove('hide')};
 cv.addEventListener('mousedown',e=>{if(playing&&e.button===0){setAct(true);fire()}});
 document.addEventListener('mousemove',e=>{if(playing&&document.pointerLockElement===cv)P.a+=e.movementX*.0026});
 addEventListener('keydown',e=>{if(!playing||!active||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;const k=e.key;
  if(k==='Escape'){setAct(false);return}
  if(' wasdWASDeE'.includes(k.length===1?k:'~')||k.startsWith('Arrow')){e.preventDefault();e.stopPropagation()}
  if(k===' '){fire();return}if(k==='e'||k==='E'){use();return}keys[k.toLowerCase()]=true},true);
 addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
 addEventListener('blur',()=>{keys={}});
 document.addEventListener('pointerdown',e=>{if(!wrap.contains(e.target))setAct(false)});
 wrap.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k,on=e=>{e.preventDefault();if(k==='fire')fire();else if(k==='use')use();else keys[k]=true},off=()=>{keys[k]=false};
  b.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(t=>b.addEventListener(t,off))});
 new IntersectionObserver(es=>{onscreen=es[0].isIntersecting;if(onscreen&&!playing)render()}).observe(wrap);
 function update(dt){
  const sp=2.4*dt,turn=2.1*dt;let mvx=0,mvy=0;const c=Math.cos(P.a),s=Math.sin(P.a);
  if(keys.arrowleft||keys.q)P.a-=turn;if(keys.arrowright)P.a+=turn;
  if(keys.w||keys.arrowup){mvx+=c;mvy+=s}if(keys.s||keys.arrowdown){mvx-=c;mvy-=s}if(keys.a){mvx+=s;mvy-=c}if(keys.d){mvx-=s;mvy+=c}
  const m=Math.hypot(mvx,mvy);keys.moving=m>0;if(m>0)tryMove(P.x+mvx/m*sp,P.y+mvy/m*sp);
  cool=Math.max(0,cool-dt);flash=Math.max(0,flash-dt);recoil=Math.max(0,recoil-dt*5);hurt=Math.max(0,hurt-dt*1.6);
  for(const b of bugs){if(!b.alive)continue;b.ph+=dt*4;const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy);
   if(d<8&&d>.55){const v=(.85+(.6*(BUGS0.length-bugs.filter(q=>q.alive).length)/BUGS0.length))*dt,nx=b.x+dx/d*v,ny=b.y+dy/d*v;if(!solid(nx,b.y))b.x=nx;if(!solid(b.x,ny))b.y=ny}
   if(d<.65){P.hp-=16*dt;hurt=Math.min(1,hurt+dt*4);hud();if(P.hp<=0){end(false);return}}}
  const near=cC>=2&&cD<2.1&&POST[cC];elP.textContent=near?'[ E ] Abrir · '+POST[cC].t:'';elP.classList.toggle('on',!!near);
  wrap.classList.toggle('near',!!near)}
 (function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1e3);last=now;if(document.hidden||!onscreen)return;
  if(playing)update(dt);if(playing||flash>0||hurt>0)render();else if(!playing&&ov.classList.contains('hide')===false&&!loop.p){render();loop.p=1}})(performance.now());
})();

/* ===== PÁGINA CONTINUA: scroll normal, barra de progreso y contadores ===== */
(function(){
 const H=document.documentElement,bar=document.createElement('div');bar.id='prog';document.body.append(bar);
 let q=0;const upd=()=>{q=0;const h=H.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0).toFixed(4)+')'};
 addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(upd)},{passive:true});upd();
 const st=document.createElement('div');st.className='stats';
 st.innerHTML=[[1,'año en la USAC'],[6,'lenguajes'],[7,'proyectos'],[2,'certificados']].map(a=>`<div><b data-n="${a[0]}">0</b><small>${a[1]}</small></div>`).join('');$('.hero .row').after(st);
 const count=el=>{const n=+el.dataset.n,s=performance.now();(function f(){const k=Math.min(1,(performance.now()-s)/1200);el.textContent=Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})()};
 const run=()=>{st.querySelectorAll('[data-n]').forEach(count)};
 if(H.classList.contains('bb'))new MutationObserver((m,o)=>{if(!H.classList.contains('bb')){o.disconnect();setTimeout(run,300)}}).observe(H,{attributes:true,attributeFilter:['class']});else setTimeout(run,300);
 window.NAVgo=id=>{const e=document.getElementById(id);e&&e.scrollIntoView({behavior:'smooth'})};window.NAVrefresh=()=>{};
})();

/* lo que usan otros módulos y los onclick del HTML */
window.openModal = openModal; window.closeAll = closeAll;
export { toast, term, ti, add, reduced, FL };
