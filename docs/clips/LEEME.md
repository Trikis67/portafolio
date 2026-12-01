# Clips de los proyectos (visor)

El visor de proyectos reproduce un clip si la figura del recorte tiene `data-clip="media/proyectos/clip-x.mp4"`.
Sin clip, muestra la captura grande. Los clips se descargan solo al abrir el visor.

| Proyecto | Clip | Cómo se hizo |
|---|---|---|
| Triki Radar | `clip-radar.mp4` (16 s, ~0.9 MB) | `node grabar.mjs radar.mjs clip-radar`: portada, ejemplo, cómo funciona y la entrada |
| Olorosos | `clip-olorosos.mp4` (18 s, ~0.7 MB) | `node grabar.mjs olorosos.mjs clip-olorosos`: filtrar, abrir perfume, 5 ml ×2, carrito y datos de entrega (no se envía nada) |
| Optimizador, Tk Play | pendiente | Apps de escritorio: grabar 15-20 s con Win + Alt + R (Xbox Game Bar) y convertirlo a MP4 de ~1 MB |
| Agenda de citas | pendiente | Grabar la pantalla del celular con un chat real del bot |

`grabar.mjs` abre Chrome sin ventana con un perfil limpio, sigue el recorrido con un cursor dibujado,
toma el screencast y lo codifica a MP4 (H.264) con MediaRecorder dentro del mismo Chrome: no hace falta ffmpeg.
Para revisar un clip: `Q="v=clip.mp4&t=1,4,8" OUT=hoja.webp node grabar.mjs ver.mjs x --inspect` (hoja de cuadros).
