/* Armario del guardián */
/* ===== Armario del guardián: vístelo a tu gusto (o con la ropa del mundo) ===== */
(function(){if(!document.documentElement)return;
 const SLOTS=[['head','Cabeza',[['none','Nada'],['casco','⛑️ Casco'],['boina','🎨 Boina'],['gorra','🧢 Gorra'],['copa','🎩 Copa'],['corona','👑 Corona'],['audifonos','🎧 Audífonos'],['capucha','🥷 Capucha'],['vaquero','🤠 Vaquero'],['chef','👨‍🍳 Chef'],['lana','🧶 Gorro de lana'],['birrete','🎓 Birrete'],['fiesta','🥳 Fiesta']]],
  ['face','Cara',[['none','Nada'],['anon','🎭 Máscara anónima'],['cubrebocas','😷 Cubrebocas'],['bandana','🤠 Bandana'],['payaso','🔴 Nariz de payaso']]],
  ['eyes','Ojos',[['none','Nada'],['redondos','👓 Redondos'],['sol','🕶️ De sol'],['monoculo','🧐 Monóculo'],['visor','🟩 Visor'],['lentes3d','🎬 Lentes 3D'],['pixel','👾 Pixelados'],['vr','🥽 Realidad virtual']]],
  ['neck','Cuello',[['none','Nada'],['panuelo','🔺 Pañuelo'],['bufanda','🧣 Bufanda'],['corbatin','🎀 Corbatín'],['cadena','📿 Cadena'],['gafete','🪪 Gafete'],['medalla','🏅 Medalla'],['picos','⛓️ Collar de picos']]],
  ['body','Cuerpo',[['none','Nada'],['hoodie','🧥 Sudadera'],['bata','🥼 Bata'],['chaleco','🦺 Chaleco'],['chamarra','🧥 Chamarra de cuero'],['camiseta','👕 Camiseta GS'],['sheriff','⭐ Chaleco de sheriff'],['capa','🦸 Capa']]]];
 const b=document.createElement('button');b.id='wardB';b.type='button';b.setAttribute('aria-label','Vestir al guardián');b.setAttribute('aria-expanded','false');b.textContent='🐾';
 const p=document.createElement('div');p.id='ward';p.setAttribute('role','dialog');p.setAttribute('aria-label','Armario del guardián');
 p.innerHTML='<h4>Vestir al guardián<button type="button" data-x>cerrar</button></h4><div class="wpv"><canvas id="wpvC" aria-hidden="true"></canvas><small>Gira solo · elige abajo</small></div>'+SLOTS.map(([k,n,items])=>`<fieldset><legend>${n}</legend><div class="wr" data-s="${k}">${items.map(([id,l])=>`<button type="button" data-id="${id}" aria-pressed="false">${l}</button>`).join('')}</div></fieldset>`).join('')+'<button type="button" class="wauto" aria-pressed="true">↺ Ropa del mundo (automática)</button>';
 document.body.append(b,p);
 const sync=()=>{if(!window.gsWard)return;const st=gsWard.get(),c=st.current;p.querySelectorAll('.wr').forEach(r=>r.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(c[r.dataset.s]===x.dataset.id))));p.querySelector('.wauto').setAttribute('aria-pressed',String(st.mode==='auto'))};
 const open=v=>{p.classList.toggle('on',v);b.setAttribute('aria-expanded',String(v));if(v){sync();window.gsWardPreview&&gsWardPreview(p.querySelector('#wpvC'))}else window.gsWardPreviewOff&&gsWardPreviewOff()};
 b.addEventListener('click',e=>{e.stopPropagation();open(!p.classList.contains('on'))});
 p.addEventListener('click',e=>{e.stopPropagation();const x=e.target.closest('button');if(!x)return;if(x.hasAttribute('data-x'))return open(false);
  if(x.classList.contains('wauto')){window.gsWard&&gsWard.auto()}else{const r=x.closest('.wr');window.gsWard&&gsWard.set(r.dataset.s,x.dataset.id)}sync()});
 document.addEventListener('click',()=>open(false));addEventListener('keydown',e=>{if(e.key==='Escape')open(false)});
 new MutationObserver(()=>{if(p.classList.contains('on'))setTimeout(sync,50)}).observe(document.body,{attributes:true,attributeFilter:['class']});
})();
