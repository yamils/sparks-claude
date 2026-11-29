# Documento de diseño

## Pilares

1. **Aprender haciendo**: la física nunca se explica antes de jugar. Primero el chico prueba y falla; la explicación aparece al ganar, cuando ya lo vivió.
2. **Equivocarse no es perder**: no hay vidas, tiempo límite ni castigo. "Parar" vuelve todo a su lugar. Si la máquina se queda quieta, Chispa dice "Todavía no… ¡ajustá la máquina y probá otra vez!".
3. **Física honesta**: los conceptos que enseñamos deben ser verdad en el juego (ver los tests en `tests/sim.test.ts`). Las pesadas y las livianas caen igual, el viento mueve más a lo liviano, el imán solo atrae al acero, el balancín lanza hacia el lado de la bola pesada.
4. **Generoso con dedos chicos**: zonas táctiles de al menos 36 px, grilla de 10 px y soluciones que toleran errores de colocación.
5. **Para jugar en familia**: la sección "Probalo en casa" lleva el juego a la mesa de la cocina.

## Bucle de juego

Mirar el nivel → leer el objetivo → arrastrar piezas → girar y estirar → **¡Arrancar!** → observar (cámara lenta y rastro) → ajustar → ganar → leer "¿Qué pasó acá?" → siguiente nivel.

## Piezas (17)

| Categoría | Piezas |
|---|---|
| Objetos | Pelota de goma, bola de acero (magnética, pesada), globo de helio, caja de madera, dominó |
| Estructuras | Tabla/rampa (largo y ángulo ajustables), pared de ladrillos |
| Máquinas | Trampolín, balancín (palanca), cinta transportadora, ventilador, imán, cactus (revienta globos), botón (enciende aparatos apagados) |
| Metas | Canasta, lámpara, chispa (estrella extra) |

Cada pieza tiene un dato de física que se muestra al tocarla en la caja de herramientas.

## Objetivos posibles

Meter un objeto en la canasta, reventar todos los globos, encender la lámpara o tirar todos los dominós. Se pueden combinar.

## Ajustes de física (y por qué)

Matter.js es un motor sólido pero tiene tres comportamientos que contradicen la física real. Los corregimos en `src/core/simulation.ts`:

- **Rodar**: los círculos son polígonos y al rodar pierden 3/4 de la aceleración. Las pelotas van casi sin fricción en el solver y el giro visible se calcula aparte.
- **Dominós**: el apilado rígido "come" la energía y la cadena se frena. Un dominó que ya pasó los 10° recibe un torque que lo ayuda a terminar de caer, como pasaría con uno real.
- **Trampolín**: se aplica después del solver para que el resorte devuelva la energía del golpe (×1,2).

## Personaje

**Chispa**: un robotito inventor naranja con antena de rayo. Es original y está dibujado en SVG (`src/render/art.ts`). Habla en el tono de un amigo grande y curioso, nunca de un maestro.

## Accesibilidad (hecho y pendiente)

Hecho: textos grandes, alto contraste, botones con `aria-label`, teclado (espacio = arrancar, R = girar, flechas = mover, Supr = sacar) y `prefers-reduced-motion`.
Pendiente: narración por voz de los textos (para lectores que recién empiezan), modo daltónico y escala de UI configurable.
