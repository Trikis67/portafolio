/* Galería 3D: se abre con el comando "doom" */
import { toast } from './principal.js';
/* ===== Galería 3D: se abre con el comando "doom" de la terminal ===== */
(function(){const g=document.getElementById('galeria');if(!g)return;const B=document.body;
 window.doomOpen=()=>{B.classList.add('doomon');setTimeout(()=>window.doomStart&&doomStart(),120)};
 window.doomClose=()=>{window.doomStop&&doomStop();B.classList.remove('doomon')};
 document.getElementById('doomX').addEventListener('click',()=>doomClose());
 addEventListener('keydown',e=>{if(e.key==='Escape'&&B.classList.contains('doomon')&&!document.pointerLockElement)doomClose()})})();

/* ===== Tarjeta de visita: se inclina con el ratón, se voltea al tocarla y se guarda como contacto ===== */
(function(){const tv=document.getElementById('tv');if(!tv)return;const fine=matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
 tv.addEventListener('click',()=>tv.classList.toggle('flip'));
 if(fine){tv.addEventListener('pointermove',e=>{const r=tv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;tv.classList.add('mv');tv.style.setProperty('--rx',(x*16).toFixed(2)+'deg');tv.style.setProperty('--ry',(-y*12).toFixed(2)+'deg')});
  tv.addEventListener('pointerleave',()=>{tv.classList.remove('mv');tv.style.setProperty('--rx','0deg');tv.style.setProperty('--ry','0deg')})}
 const vcf=['BEGIN:VCARD','VERSION:3.0','N:Solís García;Luis Gabriel;;;','FN:Gabriel Solís','TITLE:Desarrollador web · Estudiante de Ingeniería en Ciencias y Sistemas (USAC)','EMAIL;TYPE=INTERNET:gabrielsolis8002@icloud.com','TEL;TYPE=CELL:+50234405335','URL:https://trikis.nl/','URL:https://github.com/Trikis67','END:VCARD'].join('\r\n');
 document.getElementById('tvSave').addEventListener('click',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([vcf],{type:'text/vcard'}));a.download='Gabriel-Solis.vcf';document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);typeof toast==='function'&&toast('Contacto descargado ✔')});
 document.getElementById('tvShare').addEventListener('click',async()=>{const d={title:'Gabriel Solís — Portafolio',text:'Desarrollador web en Guatemala',url:'https://trikis.nl/'};
  try{if(navigator.share){await navigator.share(d)}else{await navigator.clipboard.writeText(d.url);typeof toast==='function'&&toast('Enlace copiado ✔')}}catch(e){}})})();
