# Portafolio · Gabriel Solís

Portafolio personal en una sola página, construido con [Vite](https://vite.dev) (JavaScript sin frameworks, módulos ES).

- **Sitio:** https://trikis.nl
- **Proyectos destacados:** tienda de perfumes Olorosos (https://trikis67.github.io/perfumes/) y su panel de administración, Triki Radar (https://radar.trikis.nl), Optimizador para Windows (https://github.com/Trikis67/Optimizador), Tk Play y el bot de citas por WhatsApp. Las capturas de la galería están en `public/media/proyectos/`.
- **Experiencia:** taller 3D cinematográfico: el scroll guía la cámara de un objeto a otro (un capítulo por sección y por proyecto), intro con la persiana del taller y títulos que se estampan letra por letra.
- **Extras:** Orden de trabajo (arma tu proyecto y envíalo por WhatsApp), tarjeta de visita descargable (.vcf) y terminal con comandos. La Galería 3D estilo Doom se abre con el comando `doom`.

## Estructura

| Ruta | Para qué sirve |
|---|---|
| `index.html` | Esqueleto: `<head>`, scripts críticos en línea (detección LITE/táctil y mundo guardado) y un `@include` por capítulo |
| `src/partials/` | El HTML por capítulo: `01-portada`, `02-proyectos`, `03a-servicios` + `03b-orden`, `04a-sobre-mi` + `04b-mascota` + `04c-stack`, `05a-trayectoria` + `05b-formacion`, `06a-tarjeta` + `06b-juego` + `06c-status`, `07-contacto` + `08-final`, y las capas comunes (cabecera, pie, terminal, modales). Cada `<section>` lleva `data-cap` con el capítulo al que pertenece |
| `src/styles/` | El CSS por sección; `index.css` los importa en el orden de la cascada |
| `src/main.js` | Punto de entrada: carga los módulos de `src/app/` y, si el equipo lo permite, el taller 3D |
| `src/app/` | Intro, página principal (modales, menú, mundos, terminal…), juego, títulos, guardián, armario, sonido y galería de prensa |
| `src/taller3d/` | La escena 3D (Three.js r128) en 15 módulos, en orden: escena, materiales, mesa, objetos, mundos, guardián, cámara, Big Bang, tema, entrada, mapa, FXAA, bucle, sombras y efectos. `estado.js` guarda lo que comparten; `cargar.js` decide si se carga |
| `public/` | Lo que se copia tal cual: `CNAME`, CV, logos, `og-image.png`, páginas legales, `amor.js` + `amor/` y `media/` |
| `vite.config.js` | Configuración y el plugin que une las partes (`<!-- @include ruta -->`) |
| `.github/workflows/publicar.yml` | Construye y publica en GitHub Pages al subir a `main` |
| `docs/` | Inventario del proyecto y capturas de referencia de cada sección |

## Probar en local

Necesita Node.js 20 o superior.

```bash
npm install
npm run dev       # servidor de desarrollo en http://localhost:5173 (también desde tu red)
npm run build     # genera dist/
npm run preview   # sirve dist/ en http://localhost:4173
```

Parámetros útiles: `?intro` (repite la intro), `?lite` (modo ligero, sin 3D), `?full` (fuerza el modo completo).

## Publicar

Al subir a `main`, GitHub Actions construye el sitio y lo publica. La primera vez hay que elegir en el repositorio
**Settings → Pages → Build and deployment → Source: GitHub Actions**. El dominio `trikis.nl` se conserva (`public/CNAME`).
