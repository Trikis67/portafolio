# Portafolio · Gabriel Solís

Portafolio personal en una sola página: **https://trikis.nl**. Oscuro, rápido y enfocado en los proyectos, construido con [Vite](https://vite.dev) y [Three.js](https://threejs.org), sin frameworks.

Concepto visual **"Casa de moneda"**: una medalla 3D con el perro del logo en relieve (cae, rebota y le pasa una luz), el perro como escultura de metal en "Sobre mí", grabados tipo billete (guilloché) dibujados con matemáticas, y acentos de metal con degradado. Dos paletas con interruptor en la cabecera: **Ámbar** (oro champaña) y **Medianoche** (plata azulada).

- **Proyectos:** Triki Radar (https://radar.trikis.nl), Olorosos (https://trikis67.github.io/perfumes/), Optimizador para Windows, Tk Play y la Agenda de citas por WhatsApp. Radar y Olorosos tienen clip de cómo funcionan.
- **Para clientes:** servicios y un cotizador que arma el mensaje y abre WhatsApp.
- **Para empresas:** sobre mí, stack, trayectoria y CV.
- **Escondido:** una terminal (tecla `/` o el botón del pie) con comandos; `te amo` abre `amor.js`.

## Estructura

| Ruta | Para qué sirve |
|---|---|
| `index.html` | `<head>` con SEO y datos estructurados, detección de equipo débil y un `@include` por sección |
| `src/sitio/partes/` | El HTML de cada sección: cabecera, inicio, proyectos, servicios, sobre mí, contacto, pie y terminal |
| `src/sitio/estilo.css` | Todo el estilo (colores y tipografías arriba, en `:root`) |
| `src/sitio/main.js` | Entrada: interfaz, visor de proyectos, terminal y, cuando el navegador queda libre, la medalla 3D |
| `src/sitio/medalla.js` | La medalla: relieve, color y brillo salen de `public/logo.png` |
| `src/sitio/perro.js` + `forma-perro.json` | La escultura del perro: silueta trazada del logo (61 vértices) extruida en metal |
| `src/sitio/guilloche.js` | Rosetas de grabado tipo billete, generadas como SVG y usadas como máscara |
| `src/sitio/movimiento.js` | Titulares palabra por palabra, rótulos "acuñados", parallax, cursor, botones magnéticos |
| `src/sitio/paleta.js` | Interruptor oro / plata |
| `src/sitio/partes/stack.html` | Stack con logos de [Simple Icons](https://simpleicons.org) (CC0) |
| `public/` | Se copia tal cual: `CNAME`, CV, logos e íconos, `og-image.png`, `robots.txt`, `sitemap.xml`, `amor.js` + `amor/` y `media/proyectos/` |
| `docs/clips/` | Grabador de los clips de los proyectos (Chrome sin ventana) |
| `docs/capturas/` | Cómo rehacer las capturas de los proyectos |

## Probar en local

Necesita Node.js 20 o superior.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # genera dist/
npm run preview   # sirve dist/ en http://localhost:4173
```

`?lite` fuerza el modo ligero (medalla con menos detalle y a 30 FPS) y `?full` lo quita. El modo ligero se activa solo en equipos con poca memoria, ahorro de datos o sin tarjeta de video.

## Publicar

Al subir a `main`, GitHub Actions construye el sitio y lo publica en GitHub Pages con el dominio `trikis.nl`.
