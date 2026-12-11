# Capturas de la galería de prensa

Cada proyecto usa una **captura fija** (no video) en marco 16:10. Pesos actuales: unos 500 KB en total.

| Proyecto | Archivos | De dónde sale |
|---|---|---|
| Olorosos (tienda de perfumes) | `perfumes-1600.webp`, `perfumes-800.webp`, `perfumes-390.webp` | Capturada de https://trikis67.github.io/perfumes/tienda/ (escritorio) y la portada (celular) |
| Triki Radar | `radar-1600.webp`, `radar-800.webp`, `radar-390.webp` | Capturada de https://radar.trikis.nl |
| Optimizador | `optimizador-1600.webp`, `optimizador-800.webp` | `docs/capturas/monitor.png` del repo Optimizador |
| Tk Play | `tkplay-1600.webp`, `tkplay-800.webp` | `docs/screenshots/reproduciendo.png` del repo Tk-Play |
| Agenda de citas | `agenda-1600.webp`, `agenda-800.webp` | Lámina con `docs/img/1-menu.svg`, `2-horarios.svg` y `3-confirmacion.svg` del repo |

## Pendiente (te toca a ti)

- [ ] **Agenda de citas:** las pantallas del repo son diagramas y dicen "Mi Negocio". Cuando tengas el bot
      con un negocio real, toma 3 capturas del chat en el celular (menú, horarios, cita agendada) y rehaz la lámina.
- [ ] **Optimizador y Tk Play (opcional):** si sacas una versión nueva, captura la ventana a pantalla completa
      (Win + Shift + S → ventana) y guárdala en PNG.

## Cómo rehacer una captura

Desde esta carpeta, en PowerShell:

```powershell
# Web en escritorio (1600×1000) y celular (390×844)
.\capturar.ps1 -Url "https://radar.trikis.nl/" -Out radar-1600.webp -W 1600 -H 1000 -Eval "document.querySelectorAll('chatgpt-sidebar').forEach(e=>e.remove())"
.\capturar.ps1 -Url "https://radar.trikis.nl/" -Out radar-390.webp -W 390 -H 844 -Mobile

# Una captura tuya (PNG) llevada al marco 16:10 en WebP
.\capturar.ps1 -Url "file:///C:/Users/gabri/vs/portafolio/media/proyectos/encuadre.html?src=mi-captura.png" -Out optimizador-1600.webp -Wait 2

# Varias pantallas lado a lado (como la del bot)
.\capturar.ps1 -Url "file:///C:/Users/gabri/vs/portafolio/media/proyectos/encuadre.html?src=uno.png,dos.png,tres.png" -Out agenda-1600.webp -Wait 2

# Versión de 800 px para celulares (a partir de la de 1600)
.\capturar.ps1 -Url "file:///C:/Users/gabri/vs/portafolio/media/proyectos/encuadre.html?src=radar-1600.webp" -Out radar-800.webp -W 800 -H 500 -Wait 1 -Quality 78
```

`-Eval` quita elementos que pueda inyectar alguna extensión del navegador.
Las capturas se toman con `prefers-reduced-motion` para que no salgan a medio animar.
