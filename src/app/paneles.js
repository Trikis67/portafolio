/* Paneles compactos y línea de tiempo */
/* ===== Paneles compactos y animados: la línea de tiempo se despliega y el contenido entra en cascada ===== */
(function(){
 /* entradas desplegables: título, lugar y fecha a la vista; el resto al tocar */
 document.querySelectorAll('.tl').forEach(tl=>{tl.querySelectorAll('.tl-r').forEach((r,i)=>{const b=r.querySelector('.tl-b'),o=b&&b.querySelector('.tl-o');if(!o||!o.nextElementSibling)return;
  const x=document.createElement('div');x.className='tl-x';const inner=document.createElement('div');while(o.nextSibling)inner.append(o.nextSibling);x.append(inner);b.append(x);
  r.classList.add('tg-on');r.tabIndex=0;r.setAttribute('role','button');const set=v=>{r.classList.toggle('open',v);r.setAttribute('aria-expanded',String(v))};set(false);   /* todas cerradas: un índice de una línea por entrada */
  const tog=e=>{if(e.target.closest('a,button'))return;set(!r.classList.contains('open'))};r.addEventListener('click',tog);r.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tog(e)}})})});
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 /* cascada: cada elemento entra un poco después del anterior */
 const groups=['.rows','.tl','.ix','.likes','.steps','.ct-links','.ow-ch'];
 groups.forEach(sel=>document.querySelectorAll(sel).forEach(g=>[...g.children].forEach((c,i)=>{c.classList.add('si');c.style.setProperty('--d',i)})));
 document.documentElement.classList.add('stag');
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('vi');io.unobserve(e.target)}}),{rootMargin:'0px 0px -12% 0px'});
 document.querySelectorAll('section:not(#hero) .wrap').forEach(w=>io.observe(w));
 /* el correo del contacto se escribe solo la primera vez que se ve */
 {const m=document.querySelector('.ct-mail[data-type]');if(m){const full=m.dataset.type;const o2=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;o2.disconnect();let i=0;m.textContent='';(function t(){m.textContent=full.slice(0,++i);if(i<full.length)setTimeout(t,32)})()},{threshold:.6});o2.observe(m)}}
 /* seguridad: si algo no se vio al cargar (por ejemplo, al saltar con un enlace), se muestra igual */
 addEventListener('hashchange',()=>setTimeout(()=>document.querySelectorAll('section .wrap').forEach(w=>{const r=w.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)w.classList.add('vi')}),400));
})();
