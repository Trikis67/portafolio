const marca=(js,n)=>`(()=>{const e=(${js});if(e)e.setAttribute('data-rec','${n}');return !!e})()`;
export default { url:'https://radar.trikis.nl/', w:1280, h:800, kbps:1400,
 pasos: async r=>{
  await r.espera(1600);
  await r.ev(marca(`[...document.querySelectorAll('h3')].find(h=>/Mantenimiento/.test(h.textContent))`,'ej')); await r.mover('[data-rec=ej]'); await r.espera(1600);
  await r.scroll(470,1500); await r.espera(500);
  await r.ev(marca(`[...document.querySelectorAll('h3')].find(h=>/Lee las bases/.test(h.textContent))`,'lee')); await r.mover('[data-rec=lee]'); await r.espera(900);
  await r.ev(marca(`[...document.querySelectorAll('h3')].find(h=>/conviene/.test(h.textContent))`,'conv')); await r.mover('[data-rec=conv]'); await r.espera(1100);
  await r.scroll(-470,1300); await r.espera(300);
  await r.ev(marca(`[...document.querySelectorAll('a')].find(a=>/Probar el radar/.test(a.textContent))`,'probar')); await r.clic('[data-rec=probar]');
  await r.espera(2200);
 }}
