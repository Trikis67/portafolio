/* Modo personal (comando "te amo" en la terminal): nada de esto está en el HTML inicial.
   Este módulo se descarga solo cuando se activa y pone la sección #love y el aviso #lo. */
const SECCION="<section id=\"love\"><div class=\"wrap\">\n  <div class=\"lb\"><h2>Para mi persona favorita ❤️</h2><p style=\"color:#6e4558\">Has desbloqueado el espacio más importante de esta página. Quiero que sepas que te amo demasiado :3</p></div>\n  <div class=\"lg\">\n    <div class=\"card\"><div style=\"font-size:38px\">🌹</div><h3>Es un detalle especial para ti mi vida.</h3><p>Entre tanto código y proyectos, tú siempre eres la parte favorita de mi día a día. Gracias por estar siempre ahí y apoyarme en todo momento.</p></div>\n    <div class=\"card\"><div style=\"font-size:38px\">✨</div><h3>Este espacio es tuyo</h3><p>No hay canción de fondo esta vez, solo estas palabras — escritas con la misma atención con la que reviso cada línea de código.</p></div>\n    <div class=\"card\"><div style=\"font-size:38px\">❤️</div><h3>Eres la mejor parte de mi vida</h3><p>No importa qué tan ocupado esté aprendiendo cosas nuevas, siempre habrá espacio pensado con mucho cariño para ti.</p></div>\n  </div>\n</div></section>";
const AVISO="<div id=\"lo\"><div style=\"font-size:100px\">💖</div>Te Amo</div>";
export function ponerSeccionAmor(){
 if(!document.getElementById('lo'))document.body.insertAdjacentHTML('afterbegin',AVISO);
 if(!document.getElementById('love')){const h=document.getElementById('hero');(h||document.body).insertAdjacentHTML(h?'afterend':'beforeend',SECCION)}
}
