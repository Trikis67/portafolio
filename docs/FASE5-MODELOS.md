# Fase 5 — Modelos reales (propuesta para aprobar antes de descargar)

## Conteo actual

Medido en la escena con `?debug3d`: **1 343 mallas** en **23 grupos** sobre la mesa, que forman unos **142 objetos**
(los otros ~130 hijos son las sombras de contacto). Están repartidos entre el taller y los otros 4 mundos con utilería propia
(cine, computadora, hacker y oeste); los mundos default, retro, cyber y night usan la utilería del taller.

Geometrías más usadas: cilindros 310, planos 305, extrusiones 250, esferas 176, toros 87, círculos 72.

## Reemplazos CC0 propuestos (Poly Haven)

Todos los modelos son de [Poly Haven](https://polyhaven.com/models), con licencia **CC0** (dominio público, sin atribución
obligatoria). El peso es el del glTF 1k original; comprimido con gltf-transform (meshopt + texturas a 512 px) se espera
**150–400 KB por modelo**. Los marcados con ✂︎ pasan de 15 000 triángulos y se simplificarían.

| # | Objeto actual | Capítulo · mundo | Modelo | Triángulos | Original |
|---|---|---|---|---|---|
| 1 | Llave | Portada y Trayectoria · taller | [Combination Wrench](https://polyhaven.com/a/combination_wrench) | 1 986 | 1.4 MB |
| 2 | Brújula (la aguja animada se conserva) | Portada · taller | [Seadogs Compass](https://polyhaven.com/a/seadogs_compass) | 11 645 | 2.6 MB |
| 3 | Aceitera | Portada · taller | [Small Oil Can 01](https://polyhaven.com/a/small_oil_can_01) ✂︎ | 16 746 | 0.9 MB |
| 4 | Cinta métrica (nuevo, decoración) | Portada · taller | [Measuring Tape 01](https://polyhaven.com/a/measuring_tape_01) | 2 868 | 0.4 MB |
| 5 | **Lámpara visible** (nuevo: la luz que sigue al cursor tendrá cuerpo) | Todo el recorrido | [Hanging Industrial Lamp](https://polyhaven.com/a/hanging_industrial_lamp) | 9 530 | 3.2 MB |
| 6 | Tuercas sueltas → destornillador | Trayectoria · taller | [Screwdriver](https://polyhaven.com/a/screwdriver) | 3 412 | 1.5 MB |
| 7 | Pinzas (nuevo) | Trayectoria · taller | [Pliers](https://polyhaven.com/a/pliers) | 4 540 | 2.0 MB |
| 8 | Lupa sobre las bases | Proyectos · Triki Radar | [Magnifying Glass 01](https://polyhaven.com/a/magnifying_glass_01) | 7 240 | 0.5 MB |
| 9 | Medidor | Proyectos · Optimizador | [Retro Multimeter](https://polyhaven.com/a/retro_multimeter) | 13 356 | 1.4 MB |
| 10 | Laptop del panel (su pantalla sigue mostrando el panel) | Proyectos · Olorosos | [Classic Laptop](https://polyhaven.com/a/classic_laptop) | 14 450 | 2.1 MB |
| 11 | Lápiz | Sobre mí · taller | [Stationery Supplies](https://polyhaven.com/a/stationery_supplies) | 4 412 | 1.9 MB |
| 12 | Libreta USAC | Formación · taller | [Binder Notebook](https://polyhaven.com/a/binder_notebook) ✂︎ | 18 077 | 1.8 MB |
| 13 | Proyector (nuevo) | Portada · cine | [Filmstrip Projector 8mm](https://polyhaven.com/a/filmstrip_projector_8mm) ✂︎ | 32 697 | 3.0 MB |
| 14 | Cámara de cine (nuevo) | Proyectos · cine | [Vintage Video Camera](https://polyhaven.com/a/vintage_video_camera) ✂︎ | 18 682 | 2.6 MB |
| 15 | Placa de circuito | Portada · hacker | [Circuit Board](https://polyhaven.com/a/circuit_board) | 14 430 | 3.2 MB |
| 16 | Farol (nuevo) | Portada · oeste | [Lantern 01](https://polyhaven.com/a/Lantern_01) ✂︎ | 33 902 | 1.4 MB |

Estimado de la escena completa: **2.5–3.5 MB**, dentro de tu límite de 4 MB. Se cargan después de la escena actual y cada
primitiva se cambia por su modelo cuando llega (carga progresiva). En celular/LITE se mantienen las primitivas.

## Lo que se queda procedural (y por qué)

- **La Gaceta, cartel de "Se busca", boletos, tarjetas y pantallas**: llevan texto propio pintado en canvas; un modelo no aporta.
- **Engranes**: giran engranados entre sí; su forma exacta importa para la animación.
- **Guardián (la mascota) y su ropa**: está hecho a medida con vestuario por mundo.
- **Taza, cassettes, teclas del Stack, sello de goma, sobre**: no hay CC0 que encaje mejor que lo actual; las teclas y el sello
  se rehacen en la Fase 6 (caja de tipos e impresión).

Quaternius y Kenney se revisaron: son low-poly estilizado y chocarían con el PBR del taller, así que no se proponen.

## Objetos a medida con Meshy (para la Fase 6)

No hay CC0 para estos; se generarían con Meshy en estilo "taller de imprenta antiguo, latón y hierro fundido, desgaste":

1. Imprenta de tipos (portada) · 2. Impresora matricial (servicios + orden) · 3. Caja de tipos móviles y tipos de plomo
(sobre mí + stack) · 4. Archivero metálico de 4 cajones (trayectoria) · 5. Telégrafo con manipulador morse (contacto)

Licencia Meshy: en planes de pago los modelos son tuyos; en el plan gratis salen con CC BY 4.0 (hay que dar crédito).
Necesita tu cuenta y tu clave API (la configuras tú: `MESHY_API_KEY` en tus variables de entorno).

## Herramientas necesarias

- `@gltf-transform/cli` (npm, solo en el proyecto) para comprimir.
- Para texturas **KTX2**: KTX-Software (instalador con administrador → AnyDesk). Sin él, WebP.
