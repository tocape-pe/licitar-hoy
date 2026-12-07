# DESIGN.md: Licitar Hoy

Reglas de diseño del sitio. Léelas antes de tocar `site/static/estilos.css` o
las plantillas. Parten de las de Chamba al Toque, con identidad propia. El
objetivo: que el dueño de una pyme entienda en 3 segundos qué compra el
Estado, cuánto (si se sabe), quién lo compra y hasta cuándo puede consultar,
desde un celular y con pocos datos.

## Diciembre 2026: SEO al publicar el rediseño
Imagen para compartir en redes `site/static/og-licitar-hoy.png` (1200×630) con `og:image` y `twitter:card`
(summary_large_image) en todas las páginas. Descripciones de las guías "Cómo participar", "Etapas" y "Glosario"
recortadas a menos de 160 caracteres. Títulos, canonical, robots, sitemaps y datos estructurados: sin cambios.

## Diciembre 2026 (v5): validado de 320 a 1920 px
Revisión en 11 anchos. Reglas al final de `estilos.css` ("v5 · validación de tamaños"): `.deps` con columnas
`minmax(0,1fr)` (y `.deps-largo` a una columna en celular para entidades), plazos que pueden partirse, botón del
buscador a lo ancho de 600 a 1199 px en la portada, `.envoltura` de 1320 px desde 1600 px, vista tabla desde 1200 px.

## Diciembre 2026 (v4): vista lista/tarjetas
Macro `vistas(id, texto)` en `_tarjeta.html` + bloque al final de `interfaz.js`: cada `.rejilla[data-vista]` tiene
una vista por defecto (`lista` en la portada, `tarjetas` en listados y buscador); la elección del usuario se guarda
en `localStorage["lh-vista"]` y el script de `<head>` la pone como `data-v` en `<html>` antes de pintar (sin saltos).
La vista lista es CSS puro (grid con áreas ≥1000 px). El buscador muestra `.b-ideas` mientras está vacío.

## Diciembre 2026 (v3): identidad propia "plano técnico"
Para que Licitar Hoy no se vea igual que Chamba al Toque, al final de `estilos.css` hay un bloque
"LICITAR HOY · IDENTIDAD PROPIA" que redefine el aspecto sin tocar el HTML: cabecera azul marino sólida con
subrayado cian, portada clara con cuadrícula de plano (`--plano`) y panel "Hoy en el Estado" oscuro, ventajas en
una barra con divisiones, radios cortos (`--r-s/m/l` 4/6/10 px), tarjetas con barra lateral cian, encabezados de
listados/fichas/guías con borde izquierdo y cuadrícula, pie y menú lateral azul con cuadrícula. Fuentes locales
(OFL): Inter, Inter Display (títulos, `--f-titulo`) y JetBrains Mono (montos, nomenclaturas y etiquetas,
`--f-mono`). Plus Jakarta Sans ya no se usa.

## Diciembre 2026: mismo diseño que Chamba al Toque
El sitio usa ahora el sistema de diseño de Chamba al Toque (hermano de toca.pe), adaptado a licitaciones:

- **Colores y fuente:** `site/static/tema.css` (azul marino como acento sobre blanco, para distinguirse del rojo de Chamba; pizarra oscura en el pie, modo
  oscuro automático, fuente Plus Jakarta Sans servida desde el mismo sitio). Componentes en `estilos.css`; lo
  propio de Licitar Hoy está al final ("LICITAR HOY · piezas propias"). El build junta las dos hojas y las publica
  como `estilos.<huella>.css` (y `interfaz.<huella>.js`): si se sube build.py sin las plantillas nuevas, el build
  se detiene en vez de publicar una web sin diseño.
- **Cabecera** de ancho completo, fija, con subrayado rojo en la sección actual, barra roja de avance de lectura,
  buscador y botón "Adjudicadas". En celular y tablet: lupa y menú lateral. Alto fijo: nada salta al recargar.
- **Pantalla de entrada** con el logo al abrir o recargar (no en cada clic), cargador al navegar, desplazamiento
  suave con la rueda del mouse, luz que sigue al mouse en las tarjetas, secciones que aparecen al bajar y cifras
  que cuentan. Todo respeta "reducir movimiento" y sin JS la web funciona igual.
- **Portada:** héroe rojo con buscador (texto, tipo y departamento con desplegables propios), panel "Hoy en el
  Estado", ventajas, cierres de la semana, explorar (rubro, monto, adjudicadas), guías, bloque de toca.pe,
  departamentos, preguntas frecuentes.
- **Ficha de licitación:** encabezado en tarjeta; en computadora, panel fijo a la derecha con monto, plazo, datos
  clave y botones (bases y ficha oficial); en celular, barra fija abajo. Ítems, fechas y documentos como tarjetas;
  pasos "Cómo participar".
- **Guías:** `site/guias.py` les da forma (índice fijo, pasos numerados, recuadros) sin cambiar el texto.
- **toca.pe:** `CREADOR` y `OTRAS_HERRAMIENTAS` en build.py, bloques en `templates/_toca.html` ("Cotiza gratis",
  naranja de toca.pe). Enlaces con `utm_source=licitarhoy`.
- **Datos de relleno** ("HHH", "---", "prueba"): `textos.relleno()`; no se muestran ni crean páginas.
- AdSense y GoatCounter siguen con las mismas cuentas; se pueden cambiar o apagar con las variables
  `LICITAR_ADSENSE` y `LICITAR_GOATCOUNTER` (valor `no`).

Las reglas de abajo sobre datos honestos, plazos y accesibilidad siguen vigentes. La paleta ahora vive en tema.css (azul marino
#1d4f91 en botones, #173f78 en enlaces, héroe #14284b); el naranja queda solo para toca.pe.

## Componentes
- **Tarjeta:** entidad (gris) → qué se compra (negrita) → monto grande → objeto · tipo · departamento → plazo de consultas → pie con la nomenclatura. Toda la tarjeta es un solo enlace (`::after` absoluto).
- **Plazo:** "Consultas hasta hoy/mañana/el lunes 2 de noviembre". Urgente (≤ 3 días) en etiqueta naranja con texto oscuro.
- **Dato que no viene ≠ dato inventado.** Sin monto: "Monto no publicado". Sin fechas de ofertas o buena pro: se dice que no vienen en los datos abiertos y se manda a la ficha oficial. Nunca se calculan.
- **El departamento es el de la sede de la entidad**, no necesariamente el de ejecución: se rotula así.

## Interacción y accesibilidad (Web Interface Guidelines de Vercel)
- Áreas táctiles de al menos 44 px, foco visible y enlace "Saltar al contenido".
- `touch-action: manipulation`, y `color-scheme` y `theme-color` coherentes con el tema.
- Nada de pop-ups ni anuncios que tapen el aviso. Sin JS obligatorio.
- Logo, favicon e imagen para redes: se generan con Gemini (pendiente); mientras tanto, solo el nombre en texto.

## Cómo revisar un cambio (los "ojos")

```sh
.venv/Scripts/python -m pip install -r requirements-dev.txt
.venv/Scripts/python site/build.py --data out/avisos.json --out public-prev --state out/state-prev.json --base-url http://127.0.0.1:8796
.venv/Scripts/python -m http.server 8796 --directory public-prev
MSYS_NO_PATHCONV=1 .venv/Scripts/python herramientas/mirar.py http://127.0.0.1:8796 / /departamento/cusco/ --out out/capturas
```

En Git Bash hace falta `MSYS_NO_PATHCONV=1` (si no, "/" se convierte en
`C:/Program Files/Git/`). Playwright 1.55 o más nuevo: con 1.48, Edge ya no
arranca (quitó el modo headless viejo). `mirar.py` toma capturas en 390, 768
y 1440 px y avisa de scroll horizontal, áreas táctiles chicas, imágenes sin
medidas y errores de consola. Hay que mirar las capturas, corregir los 3
peores problemas y repetir (máximo 3 rondas).
