# Inventario del portafolio (Fase 0 de la reestructura)

Estado al 30-nov-2026, rama `reestructura` (sale de `galeria-prensa`, que incluye `mejora-calidad-3d`).
Capturas de referencia de cada sección en [`referencia/escritorio/`](referencia/escritorio) (1440×900) y
[`referencia/movil/`](referencia/movil) (390×844), tomadas con Chrome headless y `prefers-reduced-motion`
(sin intro, cámara sin transición).

## Archivos

| Archivo | Peso | Qué es |
|---|---|---|
| `index.html` | 224 KB | Toda la página: ~1 090 líneas de CSS, el HTML de 15 secciones y 12 bloques `<script>` en línea |
| `taller3d.js` | 150 KB | Escena 3D (Three.js r128 global), un IIFE de ~1 090 líneas |
| `sonido.js` | 16 KB | Sonido sintetizado (Web Audio) por mundo |
| `amor.js` + `amor/` | 44 KB + 25 `.bin` | Modo personal oculto; fotos cifradas (AES, PBKDF2) y `manifest.json` |
| `condiciones.html`, `privacidad.html`, `politicas.css` | 4 KB | Páginas legales |
| `CV-Luis-Gabriel-Solis-Garcia.pdf` | 4 KB | Currículum |
| `logo.png` (434 KB), `logo-160.png` (49 KB) | | Ícono; `logo.png` ya no se usa al compartir (ahora `og-image.png`) |
| `optimizador-logo.png`, `tkplay-logo.png` | 33 KB | Sin uso tras la galería de prensa (eran de las vistas falsas) |
| `og-image.png` | 529 KB | Imagen al compartir |
| `media/proyectos/` | ~500 KB | Capturas de la galería de prensa + `capturar.ps1`, `encuadre.html`, `PENDIENTES.md` |
| `CNAME` | | `trikis.nl` |

Dependencias externas: Google Fonts (Alegreya Sans, Alfa Slab One, Rye, Sancreek, Special Elite, Newsreader),
Three.js r128 (cdnjs, por `document.write` salvo en LITE), los pases de posprocesado r128 (jsDelivr, solo
escritorio con WebGL2), Lenis 1.3.26 (jsDelivr, solo ratón y sin movimiento reducido) y la API pública de GitHub
(estado en vivo).

## Secciones (orden actual en `index.html`)

| # | id | Contenido | Toma 3D (`taller3d.js`) |
|---|---|---|---|
| — | `intro` (div) | Telón por mundo: persiana, cine, BIOS, SSH, cantina | — |
| 00 | `hero` | Portada, cifras (como etiquetas 3D en escritorio) | Base de corte con La Gaceta, engranes, brújula |
| 00 | `indice` | "Elige por dónde empezar" (8 enlaces) | — |
| — | `love` | Tarjetas "Para mi persona favorita" (ocultas hasta el modo amor) | — |
| 01 | `projects` | Galería de prensa: Olorosos, Triki Radar, Optimizador, Agenda, Tk Play + Panel admin y Este portafolio | Una toma por tarjeta (`.pc.rad`, `.pc.opt`, `.pc.agd`, `.pc.tk`, `.pj .card`) |
| 02 | `servicios` | Servicios | `SV` |
| 03 | `about` | Sobre mí | `AB` (taza, Gaceta) |
| — | `mascota` | El guardián: caricias y armario | `MH` |
| 04 | `skills` | Stack | `SK` |
| 05 | `experiencia` | Trayectoria (línea de tiempo) | `EX` |
| 06 | `formacion` | USAC, cursos y certificaciones | `FO` |
| 07 | `orden` | Tu orden de trabajo → WhatsApp | `OR` (sello) |
| ★ | `tarjeta` | Tarjeta de visita descargable (.vcf) | `XO` |
| ★ | `status` | Estado en vivo (eventos de GitHub) | `XS` |
| ✉ | `contact` | Contacto + formulario | `CT` |
| — | `final` | Mapa del recorrido (la mesa completa) | Vista aérea, etiquetas clicables |
| — | `footer` | Pie | — |

Fuera de las secciones: `#galeria` (juego Doom), `#term` (terminal), `#pop`, modales `#pm` (detalles) y `#cvm` (CV),
`#flash`, `#lo` (modo romántico antiguo), `#cd`, HUD e índice de capítulos (los crea `taller3d.js`).

## Scripts y funciones interactivas

| Función | Dónde vive | Depende de |
|---|---|---|
| Detección LITE / TOUCH / SIMPLE, `?lite` `?full` `?intro` | `<head>` (líneas 5-20) | — |
| Limpieza del service worker viejo `coi-sw.js` | `<head>` | — |
| Carga de Three.js r128 | `<head>` línea 34 (`document.write`) | `window.LITE` |
| Tema/mundo guardado (`gsTheme`) | primer `<script>` del `<body>` | `localStorage` |
| Intros por mundo (`playIntro`) | `<script>` línea ~1129 | clases `bb`/`noi` |
| Escritura animada, modales (`MD`, `openModal`), CV (`openCv`), menú, volver arriba | script principal (~1499-1748) | — |
| Estado en vivo (`tick`, `fetch` a GitHub) | script principal | API de GitHub |
| Reveal, barras, scrollspy | script principal | — |
| **Mundos**: `setTheme` (kraft, cine, pc, hacker, oeste + default, retro, cyber, night) | script principal | intros, `taller3d.js` (lee la clase del `body`), `sonido.js` |
| **Modo amor**: comando `te amo` → `love()` carga `amor.js?v=4` al vuelo; si falla, `loveOld()` | script principal | `amor.js`, `amor/`, sección `#love`, `#lo` |
| Formulario de contacto | script principal | — |
| **Terminal** (`CMD`): help, about, github, cv, status, clear, theme, doom, intro, bigbang, matrix, `te amo`, `hitandrun`/`hit and run`/`simpsons`/`springfield` | script principal + easter egg (~1749) | `bigBang` (`taller3d.js`), `doomOpen` |
| Cursor propio, comandos rápidos | script principal | — |
| **Juego**: Galería 3D estilo Doom (raycaster) | script principal + `<script>` ~1799 | `#galeria` |
| Hit & Run (easter egg) | `<script>` ~1749 | terminal |
| Títulos que se estampan letra por letra | `<script>` ~1767 | sin movimiento reducido |
| Página continua: barra de progreso y contadores | script principal | — |
| Paneles compactos / línea de tiempo | `<script>` ~1817 | — |
| **Mascota**: caricias (`gsPet`) y armario (`gsWard`, vista previa 3D `gsWardPreview`) | `<script>` ~1838 y ~1845 | `taller3d.js` |
| **Tarjeta** de visita .vcf | sección `#tarjeta` | — |
| **Sonido** por mundo | `sonido.js` | botón `#snd` |
| **Taller 3D**: tomas por sección, lámpara, HUD, índice, mapa final, `bigBang`, efectos por mundo, LITE/táctil, pixel ratio adaptativo, FXAA, Lenis | `taller3d.js` | Three.js r128, selectores de sección (tabla de arriba) |
| Galería de prensa (color al verse en táctil) | último `<script>` | `.prensa` |

## Datos que se guardan en el navegador

`gsTheme` (mundo), `gsPet` (caricias), `gsWard` (ropa del guardián) en `localStorage`; `gsIntro` en `sessionStorage`.

## Observaciones para las fases siguientes

- La carrera aparece como "Ingeniería en Sistemas" (25 veces) y "Ingeniería en Ciencias y Sistemas" (30): Fase 3.
- El CV se enlaza en 5 lugares con el nombre `CV-Luis-Gabriel-Solis-Garcia.pdf`: Fase 3.
- La sección `#love` está en el HTML inicial; la Fase 2 la saca y la carga con `amor.js`.
- El `<noscript>` dice que el portafolio "necesita JavaScript"; la Fase 3 debe dejar el texto legible sin JS.
- Las tomas 3D dependen de los `id` y clases de sección: cualquier cambio de orden (Fase 2) se refleja en `shot(...)`.
- `optimizador-logo.png` y `tkplay-logo.png` ya no se usan.
