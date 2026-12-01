/* El guardián: botón de caricias */
/* ===== El guardián: botón de caricias (salta, mueve la cola y ladra) ===== */
(function(){const b=document.getElementById('petB'),n=document.getElementById('petN');if(!b)return;let c=0;try{c=+localStorage.getItem('gsPet')||0}catch(e){}n.textContent=c;
 b.addEventListener('click',e=>{c++;n.textContent=c;try{localStorage.setItem('gsPet',c)}catch(x){}n.classList.remove('bump');void n.offsetWidth;n.classList.add('bump');b.classList.remove('pp');void b.offsetWidth;b.classList.add('pp');
  window.gsPet&&gsPet();const w=(document.body.className.match(/theme-(\w+)/)||[])[1];window.gsSfx&&gsSfx(['cine','pc','hacker','oeste'].includes(w)?w:'kraft','bark');
  const r=b.getBoundingClientRect();for(let i=0;i<3;i++){const p=document.createElement('span');p.className='paw';p.textContent='🐾';p.style.left=(r.left+r.width/2-11+(i-1)*18)+'px';p.style.top=(r.top-6)+'px';p.style.setProperty('--dx',((i-1)*26)+'px');p.style.animationDelay=(i*90)+'ms';document.body.append(p);setTimeout(()=>p.remove(),1300)}})})();
