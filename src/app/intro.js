/* Intros por mundo (playIntro): persiana, cine, BIOS, SSH y cantina */
/* INTRO: cada mundo tiene la suya. Al cargar se muestra una vez por sesión; al cambiar de mundo hace de transición.
   taller = persiana metálica · cine = telón y marquesina · computadora = arranque de BIOS en CRT · hacker = conexión SSH · oeste = puertas de cantina */
(function(){
 var H=document.documentElement,I=document.getElementById('intro'),St=document.getElementById('inStage'),Sk=document.getElementById('inSkip');if(!I)return;
 var TPL={
  kraft:'<div class="in-glow"></div><div class="in-sh"><div class="in-sign"><img class="in-logo" src="logo-160.png" alt=""><small>TALLER</small><b>GABRIEL SOLÍS</b><em>Reparaciones de código · desde 2026</em></div><div class="in-tag">ABIERTO</div><i class="in-hd"></i></div><div class="in-dark"></div><div class="in-bulb"></div>',
  cine:'<div class="ci-cur l"></div><div class="ci-cur r"></div><div class="ci-val"></div><div class="ci-mq"><img class="in-logo" src="logo-160.png" alt=""><small>ESTRENO</small><b>GABRIEL SOLÍS</b><small>PORTAFOLIO · 2026</small></div>',
  pc:'<div class="pc-scr"><pre class="in-txt"></pre><div class="pc-boot"><img class="in-logo" src="logo-160.png" alt=""><b>Gabriel<span>Solís</span></b><small>Portafolio · edición 2000</small><i><u></u></i></div></div>',
  hacker:'<div class="hk-scr"><pre class="in-txt"></pre></div>',
  oeste:'<div class="ow-sky"></div><div class="ow-mesa"></div><div class="ow-d l"></div><div class="ow-d r"></div><div class="ow-sg"><img class="in-logo" src="logo-160.png" alt=""><small>SALOON</small><b>Gabriel Solís</b><small>BIENVENIDO, FORASTERO</small></div><i class="ow-tw"></i>'};
 var LINES={pc:['GS BIOS 2000   (C) 2026 Gabriel Solís','','Procesador: Ingeniería en Ciencias y Sistemas ...... OK','Memoria: 6 lenguajes ............................ OK','Unidad C: 7 proyectos ........................... OK','','C:\\> PORTAFOLIO.EXE_'],
  hacker:['$ ssh gabriel@trikis.nl','> conectando al taller............ ok','> descifrando portafolio  [██████████] 100%','> acceso concedido. bienvenido._']};
 var worldOf=function(n){return n==='cine'||n==='pc'||n==='hacker'||n==='oeste'?n:'kraft'};
 var busy=false,skip=false,timers=[];
 function wait(ms){return new Promise(function(r){if(skip)return r();var id=setTimeout(r,ms);timers.push(id)})}
 var curW='kraft',sfx=function(ph){if(window.gsSfx)window.gsSfx(curW,ph)};
 function type(arr){var el=St.querySelector('.in-txt');if(!el)return Promise.resolve();return (async function(){for(var i=0;i<arr.length;i++){if(skip){el.textContent=arr.join('\n');return}var l=arr[i];for(var j=1;j<=l.length;j+=3){if(skip)break;el.textContent=arr.slice(0,i).join('\n')+(i?'\n':'')+l.slice(0,j);sfx('type');await wait(9)}el.textContent=arr.slice(0,i+1).join('\n');await wait(70)}})()}
 function stop(){if(busy)skip=true}
 Sk.addEventListener('click',function(e){e.stopPropagation();stop()});document.addEventListener('keydown',stop);I.addEventListener('pointerdown',stop);
 /* first: la página arranca tapada · mid: cambia el mundo mientras la intro tapa la pantalla */
 async function play(name,mid,first){if(busy)return;busy=true;skip=false;var w=worldOf(name);
  curW=w;I.className='w-'+w;St.innerHTML=TPL[w];I.style.display='block';Sk.style.display='';void I.offsetWidth;
  if(!first){I.classList.add('cover');sfx('cover');await wait(w==='kraft'?700:w==='cine'?850:w==='oeste'?800:520);if(mid)mid()}
  if(LINES[w]){await wait(first?250:120);await type(LINES[w]);await wait(320);if(w==='pc'){I.classList.add('boot');sfx('boot');await wait(1300)}}else await wait(first?450:250);
  if(first)H.classList.remove('bb');I.classList.remove('cover');I.classList.add('open');sfx('open');
  await wait(w==='kraft'?2600:w==='cine'?2100:w==='oeste'?1900:700);
  I.classList.add('out');Sk.style.display='none';await new Promise(function(r){setTimeout(r,skip?300:650)});
  I.style.display='none';I.className='';St.innerHTML='';busy=false;timers.forEach(clearTimeout);timers=[]}
 window.playIntro=function(n,mid){play(n,mid,false)};
 if(!H.classList.contains('bb')||H.classList.contains('noi')){I.style.display='none';H.classList.remove('bb');return}
 try{sessionStorage.setItem('gsIntro','1')}catch(e){}
 var saved='kraft';try{saved=localStorage.getItem('gsTheme')||'kraft'}catch(e){}
 setTimeout(function(){if(busy){skip=true}},7000);
 play(saved,null,true).catch(function(){H.classList.remove('bb');I.style.display='none';busy=false});
})();
