---
name: motion-choreography
description: Animaciones y microinteracciones del portafolio. Úsala al añadir o cambiar cualquier movimiento: apariciones al hacer scroll, hover y press de botones, enlaces y tarjetas, transiciones entre secciones, modales o escenas 3D. Exige Framer Motion (React) o GSAP + ScrollTrigger / transiciones CSS (HTML/JS vanilla), la curva cubic-bezier(0.16, 1, 0.3, 1), solo propiedades aceleradas por GPU y soporte de prefers-reduced-motion.
---

# Motion Choreography — animaciones y microinteracciones

## 1. Herramientas según el stack
- **React**: Framer Motion (`motion` components, `AnimatePresence`, `useReducedMotion`).
- **HTML/JS vanilla (este portafolio: Vite sin framework)**: transiciones/animaciones CSS para todo lo simple; **GSAP + ScrollTrigger** solo cuando haga falta coreografía ligada al scroll (pin, scrub, timelines). Antes de añadir GSAP como dependencia, pedir permiso al usuario (es una descarga).

## 2. Curva y tiempos
- Curva base: **`cubic-bezier(0.16, 1, 0.3, 1)`** (sale rápido, frena suave). Guardarla en una variable (`--ease-out-expo`).
- Duraciones según tamaño y frecuencia:
  - microinteracciones (hover, press, toggle): **120–200 ms**;
  - entradas de elementos y modales: **250–450 ms**;
  - coreografías de página o de escena: **≤ 900 ms** en total.
- **Las salidas son más rápidas que las entradas** (≈ 60–70 % de la duración).
- Lo que el usuario hace muchas veces (navegar, escribir) no se anima o se anima casi imperceptible.

## 3. Rendimiento
- Animar **solo `transform`, `opacity` y `clip-path`** (y `filter` puntual y breve). **Nunca** `width`, `height`, `top`, `left`, `margin` ni `padding`.
- `will-change` solo durante la animación, no permanente.
- Nada de cambiar variables CSS en `:root` en cada cuadro; mover elementos sueltos.
- Escenas 3D/canvas: pausar fuera de pantalla y con la pestaña oculta.

## 4. Microinteracciones
- **Botones**: hover con leve cambio de luz/borde; **press** con `scale(0.97)` en 120–160 ms. Estados de carga/éxito visibles.
- **Enlaces**: subrayado que entra (`transform: scaleX`) desde el origen del cursor.
- **Tarjetas**: hover con **elevación sutil** (`translateY(-2px a -4px)`), sombra por capas un poco mayor y **brillo sutil en el borde** (borde 1 px que se aclara o un degradado en el borde). Sin inclinaciones 3D ni seguir al cursor.
- Solo con `@media (hover: hover)`; en táctiles, feedback en `:active`.

## 5. Scroll y secciones
- Apariciones **escalonadas (stagger)** de 40–80 ms entre hijos, recorrido corto (8–16 px) y una sola vez (no repetir al volver a subir).
- Un único momento coreografiado fuerte por página (la entrada de la portada); el resto, discreto.
- Transiciones entre secciones suaves: cambios de fondo o de luz graduales, sin cortes bruscos.

## 6. Accesibilidad
- Respetar **`prefers-reduced-motion: reduce`**: sin desplazamientos ni rotaciones; como mucho, fundidos cortos. El contenido siempre visible aunque JS falle.
- Nada que parpadee más de 3 veces por segundo.
- Las animaciones nunca bloquean la interacción ni el foco del teclado.
