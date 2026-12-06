# Guía de estilo visual

Resumen del manual de identidad («El Taller de Yamil · Identidad visual», en la carpeta privada de Canva del autor). Todo el arte del juego sigue estas reglas.

## Esencia
Cálido, pícaro, seguro y sorprendente. Para chicos desde los 7 años y para jugar en familia. Nunca infantiliza, nunca da miedo.

## Paleta
| Nombre | Color | Uso |
|---|---|---|
| Chispa | `#ff8c42` | protagonista, acción, botón principal |
| Turquesa | `#2ec4b6` | progreso, éxito |
| Amarillo | `#ffd166` | estrellas, chispas, premios |
| Coral | `#ef476f` | sorpresa, alertas suaves |
| Celeste | `#4cc9f0` | aire, agua |
| Violeta | `#8e7dff` | magia, apoyo |
| Tinta | `#2d2347` | contornos y textos (nunca negro puro) |
| Crema | `#fff7e8` | fondos |

## Tipografía
- **Baloo 2** (redondeada, gruesa): títulos, recompensas, llamados a la acción.
- **Nunito**: textos y explicaciones.
- Mínimos: 24 px en tablet, 22 px en celular para textos de lectura; botones 26 px en negrita.
- Las fuentes van empaquetadas con el juego (funciona sin internet y sin pedir nada a terceros).

## Cinco reglas de ilustración
1. **Contorno grueso** en tinta `#2d2347` (≈ 6–8 % del tamaño del objeto; 3 px en piezas del tablero).
2. **Formas blandas**: esquinas redondeadas, siluetas simples, nada puntiagudo ni amenazante.
3. **Luz simple**: siempre desde arriba a la izquierda; un brillo y una sombra sólida por objeto (la sombra va abajo a la derecha, un tono más oscuro del color base).
4. **Textura mínima**: detalle solo donde cuenta la historia del material (vetas de madera, remaches de metal, juntas de ladrillo, reflejo del agua).
5. **Movimiento**: arcos, rebotes y squash & stretch en impactos y saltos.

## Personajes
- Chispa: cabeza ≈ 40 % del alto, ojos siempre visibles, manos grandes y simples, legible a 48 px. Accesorios: gorros, mochila, lupa.
- Tornillo (perrito), Rulo (hámster), Pipa (pajarita) y el Abuelo Yamil (rulos, anteojos, valija llena de tornillos): misma familia visual, cabezas grandes, poses expresivas.

## Fondos de mundos
Capas de profundidad suaves (lejos más claro y menos saturado), el tercio inferior despejado para el piso de juego, sin personajes ni texto. Cada mundo tiene su ambiente: Patio (juego), Juguetería (asombro), Taller del Viento (aire), Fábrica (ritmo), Feria (ruido), Faro (mar), Laboratorio (experimento), Mina de Cristal (brillo), Observatorio (espacio), Torre del Reloj (precisión).

## Sólidos low-poly (diciembre 2026)
Planetas que giran en los niveles espaciales, el cristal que canta y los racimos de la Mina, el poliedro del Laboratorio (`src/render/lowpoly.ts`, `src/render/lowpolyScene.ts`). Siguen las mismas reglas que el resto:
- **Luz** desde arriba a la izquierda; el lado oscuro va hacia una noche profunda (`#120a26`), nunca hacia el gris, para que el color no pierda su tono.
- **Contorno** en tinta solo donde lo dibujaría una persona: la silueta y los quiebres entre caras, nunca la diagonal que parte una cara plana en dos triángulos. Planetas: un círculo de 3 px. Cristales: el color del cristal mezclado con tinta (62 %), 2,5–3 px.
- **Familias**: un objeto nuevo en un fondo que ya tiene objetos parecidos se dibuja igual que ellos (los racimos de la Mina y el cristal que canta comparten forma, luz y contorno). Nada flota sin un apoyo o un origen visible (el cristal se eleva de una corona sobre el arco).
- **Revisar en contexto**: cada pieza se aprueba en el fondo real, al tamaño del celular, quieta y en movimiento; una pieza linda sola que parece de otro juego se rehace.
- **Movimiento** lento y en el cielo, lejos del tercio inferior; quieto con «reducir movimiento» y en miniaturas.

## Interfaz
Botones grandes con sombra sólida de 8 px hacia abajo, tarjetas redondeadas, zonas táctiles de 48 px como mínimo y 16 px entre acciones. Estados: normal, pulsado y bloqueado.

## Estilo de menús: «taller + juguete» (diciembre 2026)

Mezcla elegida de las propuestas de `docs/estilo-ui/` (A taller de madera + C juguete brillante):

- **Madera del taller** (`src/assets/ui/wood.webp`, del proyecto de Canva) en el panel de la portada, los carteles de título de cada pantalla, el marco de las ventanas y la mesa de trabajo alrededor del tablero. Remaches de bronce en las esquinas del panel principal.
- **Botones brillantes**: degradé de arriba (más claro) hacia abajo, un brillo suave en la mitad superior y la base sólida en tinta. Las palabras blancas sobre botones de color llevan un contorno de tinta para que se lean siempre.
- **Íconos ilustrados** (`src/assets/ui/*.webp`, helper `uic()` en `src/ui/uiIcons.ts`) en lugar de emojis en los menús: mapa, cuaderno, tienda, engranaje, lamparita, libro, compartir, niveles, claqueta, familias, trofeo, pergamino.
- Todo vive en `src/ui/theme.css`, cargado después de `style.css`: solo cambia colores, fondos y sombras, nunca tamaños, para que las pantallas sigan entrando.
