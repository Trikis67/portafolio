/* Galería de prensa: color al verse en pantallas táctiles */
/* galería de prensa: en pantallas táctiles la foto pasa a color cuando se ve completa (con ratón lo hace el :hover) */
(function(){if(matchMedia('(hover:hover)').matches||!('IntersectionObserver' in window))return;
 const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('on',e.intersectionRatio>=.6)),{threshold:[0,.6]});
 document.querySelectorAll('.prensa').forEach(f=>io.observe(f))})();
