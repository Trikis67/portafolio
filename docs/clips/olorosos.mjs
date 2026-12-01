// marca(js, n): pone data-rec=n al elemento que devuelve js, para usarlo luego como selector
const marca=(js,n)=>`(()=>{const e=(${js});if(e)e.setAttribute('data-rec','${n}');return !!e})()`;
const valor=(s,v)=>`(()=>{const e=document.querySelector(${JSON.stringify(s)});e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));__pulso()})()`;
const vis=q=>`[...document.querySelectorAll(${JSON.stringify(q)})].filter(e=>e.offsetParent)`;
export default { url:'https://trikis67.github.io/perfumes/tienda/', w:1280, h:800, kbps:1500,
 pasos: async r=>{
  await r.espera(500);
  await r.mover('#fFamilia'); await r.ev(valor('#fFamilia','amaderado')); await r.espera(1000);
  await r.ev(marca(`${vis('.card-btn')}[0]`,'ver')); await r.clic('[data-rec=ver]'); await r.espera(700);
  await r.ev(marca(`${vis('label.size')}[1]`,'talla')); await r.clic('[data-rec=talla]');
  await r.ev(marca(`${vis('button')}.find(b=>b.textContent.trim()==='+')`,'mas')); await r.clic('[data-rec=mas]');
  await r.clic('#modalAdd'); await r.espera(500);
  await r.clic('#cartBtn'); await r.espera(1000);
  await r.ev(marca(`${vis('.cart, aside, [class*=cart] input, input')}.find(e=>e.tagName==='INPUT'&&e.type!=='hidden'&&!e.closest('header'))`,'nombre'));
  await r.mover('[data-rec=nombre]');
  await r.ev(`(async()=>{const e=document.querySelector('[data-rec=nombre]');e.focus();for(const ch of 'Ana López'){e.value+=ch;e.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(f=>setTimeout(f,70))}})()`); await r.espera(300);
  await r.ev(marca(`${vis('select')}.find(s=>/departamento/i.test(s.textContent)&&!s.closest('main'))`,'depto')); await r.mover('[data-rec=depto]');
  await r.ev(`(()=>{const s=document.querySelector('[data-rec=depto]');const o=[...s.options].find(o=>/^Guatemala$/.test(o.textContent.trim()))||s.options[1];s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));__pulso()})()`); await r.espera(700);
  await r.mover('#cartSend'); await r.ev('__pulso()'); await r.espera(1300);
 }}
