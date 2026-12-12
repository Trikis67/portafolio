# Portafolio · Gabriel Solís

Portafolio personal en una sola página: **https://trikis.nl**. Negro y cromo, rápido y enfocado en los proyectos, construido con [Vite](https://vite.dev) y [Three.js](https://threejs.org), sin frameworks.

Concepto visual **"Metal líquido"**: una gota de cromo en 3D que se deforma con el mouse, salpica al tocarla y se estira al bajar. La misma gota abre la página: cae, choca, moja toda la pantalla y se escurre mientras detrás ya se ve el sitio.

## Qué tiene

- **Intro de la gota:** cae con gravedad, suena al reventar y el metal se escurre hacia abajo dejando ver la página. Sale una vez por visita.
- **Proyectos:** Triki Radar (https://radar.trikis.nl), Olorosos (https://trikis67.github.io/perfumes/), Optimizador para Windows, Tk Play y la Agenda de citas por WhatsApp. Al abrir uno, la tarjeta crece a una página completa en los colores del proyecto: portada, la idea, el video, qué hace, lo que aprendí y el siguiente proyecto.
- **CV dentro de la página:** se lee en un visor con [pdf.js](https://mozilla.github.io/pdf.js/) sin salir del sitio, y se puede descargar.
- **Cabecera de cristal:** menú con indicador de la sección, avance del scroll, estado "Disponible" con la hora de Guatemala y botón de CV.
- **Puntero con etiquetas:** dice "Ver proyecto", "Copiar correo", "Reproducir" y más según lo que tengas debajo.
- **Banner de música:** una grabadora de tinta que, al tocarla, pone canciones; al dejar de ver el banner se detiene. La mascota cambia de baile con cada canción.
- **Mascota:** un personaje de tinta de cuerpo entero que aparece en cada sección haciendo algo (programar, tomar café, escuchar música).
- **Detalles:** texto que se ilumina palabra por palabra, correo que ondula y se copia al tocarlo, firma gigante en el pie, sonidos sintetizados con Web Audio (se pueden apagar) y el perro del logo como escultura de metal.
- **Para clientes:** servicios y un cotizador que arma el mensaje y abre WhatsApp.
- **Escondido:** una terminal (tecla `/` o el botón del pie) con comandos; `te amo` abre `amor.js`.

## Estructura

| Ruta | Para qué sirve |
|---|---|
| `index.html` | `<head>` con SEO y datos estructurados, detección de equipo débil, la intro y un `@include` por sección |
| `src/sitio/partes/` | El HTML de cada sección: cabecera, inicio, proyectos, servicios, sobre mí, stack, banner de música, contacto, pie y terminal |
| `src/sitio/estilo.css` | Todo el estilo (colores y tipografías arriba, en `:root`) |
| `src/sitio/main.js` | Entrada: arranca cada pieza y carga la gota 3D después de la intro |
| `src/sitio/gota.js` | La gota de cromo (shader con ruido, ondas y salpicadura) y la escena de la intro |
| `src/sitio/intro.js` | La caída de la gota, el choque y la salida de la intro |
| `src/sitio/caso.js` | La página completa de cada proyecto (crece desde la tarjeta) |
| `src/sitio/cv.js` | El visor del CV con pdf.js |
| `src/sitio/puntero.js` | El puntero con etiquetas y el correo animado |
| `src/sitio/revela.js` · `firma.js` | Texto que se ilumina con el scroll, firma del pie, título de contacto y entrada del banner |
| `src/sitio/sonido.js` | Sonidos sintetizados, ambiente por sección y las canciones del banner |
| `src/sitio/mascota.js` | La mascota que aparece en cada sección |
| `src/sitio/hojas.js` | Proyectos que se apilan con el scroll (GSAP + Lenis, solo computadora) |
| `src/sitio/perro.js` + `forma-perro.json` | La escultura del perro: silueta trazada del logo extruida en metal |
| `src/sitio/fondo.js` · `guilloche.js` | Fondo de ondas, regla de secciones a la derecha y grabados tipo billete |
| `src/sitio/movimiento.js` · `ui.js` | Titulares palabra por palabra, parallax, botones magnéticos, cabecera y cotizador |
| `public/` | Se copia tal cual: `CNAME`, CV, logos, `og-image.png`, `robots.txt`, `sitemap.xml`, `amor/` y `media/` |
| `docs/clips/` · `docs/capturas/` | Cómo rehacer los clips y las capturas de los proyectos |

## Probar en local

Necesita Node.js 20 o superior.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # genera dist/
npm run preview   # sirve dist/ en http://localhost:4173
```

`?lite` fuerza el modo ligero (gota con menos detalle y a 30 FPS) y `?full` lo quita. El modo ligero se activa solo en equipos con poca memoria, ahorro de datos o sin tarjeta de video. Con "reducir movimiento" activado en el sistema no hay intro ni animaciones grandes.

## Música del banner

Las canciones están en `public/musica/` (`cancion1.mp3` a `cancion4.mp3`). Si falta alguna, suena una canción sintetizada.

## Publicar

Al subir a `main`, GitHub Actions construye el sitio y lo publica en GitHub Pages con el dominio `trikis.nl`.

## Créditos

Gorillaz es una banda de Damon Albarn y Jamie Hewlett; su nombre y su arte pertenecen a sus dueños. Este sitio no tiene relación con ellos. Logos de tecnologías: [Simple Icons](https://simpleicons.org) (CC0). 3D con Three.js (MIT), animación con GSAP y Lenis, PDF con pdf.js (Apache 2.0).
