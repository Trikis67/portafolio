/* Títulos: cada letra cae como un sello */
/* ===== Títulos: divide cada título en letras que caen como sellos al aparecer (y hacen una ola al pasar el ratón) ===== */
(function(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const H=document.documentElement,heads=[...document.querySelectorAll('h1.x3d,section h2.h2,.ct h2')];
 heads.forEach(h=>{h.setAttribute('aria-label',h.textContent.replace(/\s+/g,' ').trim());let i=0;
  const walk=n=>[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();
    c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.append(' ');return}const ws=document.createElement('span');ws.className='ltw';ws.setAttribute('aria-hidden','true');
     for(const ch of w){const s=document.createElement('span');s.className='ltc';s.textContent=ch;s.style.setProperty('--i',i++);s.style.setProperty('--r',(Math.random()*18-9).toFixed(1)+'deg');ws.append(s)}f.append(ws)});c.replaceWith(f)}
   else if(c.nodeType===1&&c.tagName!=='BR')walk(c)});
  walk(h);h.classList.add('sp');h.dataset.n=i});
 const go=h=>{if(h.classList.contains('in'))return;h.classList.add('in');setTimeout(()=>h.classList.add('done'),+h.dataset.n*26+620)};
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const h=e.target;io.unobserve(h);
  if(h.tagName==='H1'&&H.classList.contains('bb')){new MutationObserver((m,o)=>{if(!H.classList.contains('bb')){o.disconnect();setTimeout(()=>go(h),250)}}).observe(H,{attributes:true,attributeFilter:['class']})}else go(h)}),{threshold:.5});
 heads.forEach(h=>io.observe(h))})();

/* ===== Orden de trabajo: el ticket se arma con lo que eliges y se envía por WhatsApp ===== */
(function(){const root=document.getElementById('orden');if(!root)return;
 const $o=s=>root.querySelector(s),st={tipo:'',fun:[],cuando:''},tk=$o('.ow-tk'),send=$o('#ow-send'),nm=$o('#own');
 $o('#ownum').textContent='Nº '+String(Math.floor(Date.now()/36e5)%100000).padStart(5,'0');
 root.querySelectorAll('.ow-o').forEach(b=>b.setAttribute('aria-pressed','false'));
 root.querySelectorAll('.ow-ch').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('.ow-o');if(!b)return;const k=g.dataset.g,v=b.dataset.v;
  if(g.hasAttribute('data-one')){const on=b.getAttribute('aria-pressed')==='true';g.querySelectorAll('.ow-o').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed',String(!on));st[k]=on?'':v}
  else{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));st.fun=on?[...st.fun,v]:st.fun.filter(x=>x!==v)}draw(k==='fun'?v:null)}));
 nm.addEventListener('input',()=>draw());
 function draw(added){$o('#ow-c').textContent=nm.value.trim()||'—';$o('#ow-t').textContent=st.tipo||'—';$o('#ow-w').textContent=st.cuando||'—';
  const ul=$o('#ow-f');ul.replaceChildren();if(!st.fun.length){const li=document.createElement('li');li.className='ow-e';li.textContent='Elige al menos una';ul.append(li)}
  st.fun.forEach(f=>{const li=document.createElement('li');li.textContent=f;if(f===added)li.className='nw';ul.append(li)});
  const ok=!!(st.tipo&&st.fun.length&&st.cuando);send.disabled=!ok;tk.classList.toggle('ok',ok)}
 send.addEventListener('click',()=>{const n=nm.value.trim(),msg=['Hola Gabriel, te envío mi orden de trabajo ('+$o('#ownum').textContent+'):','• Proyecto: '+st.tipo,'• Funciones: '+st.fun.join(', '),'• Entrega: '+st.cuando].concat(n?['Mi nombre: '+n]:[]).join('\n');
  window.open('https://wa.me/50234405335?text='+encodeURIComponent(msg),'_blank','noopener')});
 draw()})();
