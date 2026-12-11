---
name: portfolio-polish
description: Auditoría y optimización de conversión y rendimiento del portafolio. Úsala al revisar o mejorar la página completa, antes de publicar, o cuando haya que priorizar qué mostrar primero. Exige jerarquía enfocada en proyectos reales, demos en vivo, código y CV visible/descargable; carga optimizada de imágenes, escenas 3D/canvas y contraste WCAG AA.
---

# Portfolio Polish — conversión, rendimiento y accesibilidad

## 1. Jerarquía para convertir
Quien visita (cliente o reclutador) decide en ~30 s. Lo primero que debe encontrar:
1. **Qué hace la persona** en una frase concreta y **prueba inmediata** (proyectos reales).
2. **Demos en vivo** y **código** de cada proyecto, a un clic y bien visibles.
3. **CV** visible y descargable desde la cabecera y desde Sobre mí/Contacto.
4. Una forma de contacto directa (correo, WhatsApp) sin formularios largos.

Reglas:
- El proyecto más fuerte va primero y más grande. Cada proyecto: qué es, para quién, resultado o dato concreto, stack, enlaces (demo / código / descarga).
- Un CTA principal por sección; el resto, secundarios.
- No perder información existente del usuario al reorganizar.

## 2. Rendimiento
- Imágenes en **WebP/AVIF**, con `width`/`height` (sin saltos de layout, CLS < 0.1), `srcset`/`sizes`, `loading="lazy"` y `decoding="async"` fuera de la primera pantalla; la imagen principal de la portada con prioridad.
- **Escenas 3D/canvas**: cargarlas después del texto (import dinámico), solo cuando estén cerca de la pantalla; pausar fuera de vista; bajar resolución/efectos en equipos débiles o sin GPU; un respaldo estático si no hay WebGL.
- Fuentes: `preconnect`, `display=swap`, pocas variantes.
- Metas: **LCP < 2.5 s**, **INP < 200 ms**, **CLS < 0.1** en un celular de gama media; JS inicial pequeño.
- Medir antes y después (Lighthouse / trazas) y reportar números reales.

## 3. Accesibilidad (WCAG AA)
- Contraste 4.5:1 (texto normal) y 3:1 (grande y controles), en cada paleta.
- Todo usable con teclado y con foco visible; orden de tabulación lógico.
- Textos alternativos útiles en imágenes; decorativo con `alt=""` / `aria-hidden`.
- Diálogos con foco atrapado y cierre con Esc; `prefers-reduced-motion` respetado.
- Idioma declarado (`lang="es"`), un solo `h1`, títulos en orden.

## 4. SEO y compartir
- `title` y `description` concretos, `canonical`, Open Graph con imagen 1200×630, datos estructurados (Person + proyectos), `robots.txt` y `sitemap.xml`.

## 5. Entrega de la auditoría
Formato: hallazgo → por qué importa → cambio propuesto → cómo se verifica. Ordenar por impacto (conversión > accesibilidad > rendimiento > estética).
