---
name: frontend-pro
description: Reglas estrictas de interfaz y jerarquía visual para el portafolio trikis.nl (y cualquier página de Gabriel). Úsala al diseñar o modificar secciones, componentes, colores, tipografía, espaciado o layout. Exige alto contraste, un solo acento, tipografía expresiva con jerarquía clara, espaciado generoso, bordes sutiles, sombras por capas, bento grids solo donde ordenen, diseño 100% responsive y cero estética genérica de IA.
---

# Frontend Pro — interfaz y jerarquía

Aplica estas reglas a todo cambio visual. Si una regla choca con lo que pide el usuario en ese momento, manda el usuario. Si choca con `frontend-design`, gana la opción más específica al contenido del portafolio (y dilo).

## 1. Color
- **Un solo color de acento fuerte** por paleta. Todo lo demás son neutros: fondos profundos (oscuros) o limpios (claros), texto y grises de apoyo.
- El acento se reserva para lo accionable o lo que hay que mirar primero (CTA principal, enlace activo, estado). No se usa para decorar.
- Contraste mínimo **WCAG AA**: 4.5:1 en texto normal, 3:1 en texto grande (≥ 24 px o ≥ 19 px en negrita) y en bordes de controles.
- Colores como **variables CSS semánticas** (`--fondo`, `--texto`, `--acento`, `--borde`…); nada de hex sueltos en componentes.
- Cada paleta (oro / plata) debe cumplir lo mismo; revisar ambas.

## 2. Tipografía
- **Expresiva y con jerarquía clara**: máximo 2 familias (display + texto), con una escala definida (p. ej. 1.25 o 1.333) y pesos intencionales.
- El titular es parte del diseño: tamaño, peso, interletraje y corte de línea pensados (`text-wrap: balance`).
- Texto de lectura: 16–18 px, interlineado 1.5–1.7, líneas de **≤ 75 caracteres**.
- Cifras con `font-variant-numeric: tabular-nums` cuando se comparan o cambian.

## 3. Espacio, bordes y profundidad
- **Espaciado generoso** con una escala fija (4/8 px de base: 8, 12, 16, 24, 32, 48, 64, 96, 128). Más aire entre secciones que dentro de ellas.
- **Bordes sutiles**: `1px` con baja opacidad (p. ej. `color-mix(in srgb, var(--texto) 10%, transparent)`).
- **Sombras por capas** (2–3 sombras pequeñas superpuestas, con el color del fondo), nunca una sola sombra gris genérica.
- Radios con jerarquía: contenedores grandes > tarjetas > controles. No un mismo radio en todo.

## 4. Layout
- **Bento grids solo donde aporten orden** (p. ej. proyectos con uno destacado). No convertir cada sección en tarjetas iguales.
- Alineación consistente (izquierda por defecto en texto largo); el centrado se reserva para momentos puntuales.
- **100% responsive**: mobile-first, sin scroll horizontal, objetivos táctiles ≥ 44×44 px, probado en 390 px, 768 px y 1440 px.

## 5. Prohibido (estética genérica de IA)
- Degradados morados/azules de adorno, "glassmorphism" en todo, brillos y resplandores sin función.
- Todo dentro de tarjetas idénticas con el mismo radio y la misma sombra gris.
- Etiquetas en MAYÚSCULAS espaciadas sobre cada título, numeración 01/02/03 cuando el contenido no es una secuencia, metadatos unidos con " · " por costumbre, "→" pegado a cada botón.
- Emojis como íconos; íconos de relleno sin significado.
- Textos de relleno o de venta vacía ("Soluciones innovadoras…"): cada palabra informa.
- Efectos que persiguen al cursor, botones magnéticos o inclinaciones 3D sin propósito.

## 6. Antes de entregar
- Capturas en 1440 px y 390 px, en las dos paletas.
- Foco de teclado visible en todo lo interactivo.
- Revisar contraste de cada texto sobre su fondo real.
