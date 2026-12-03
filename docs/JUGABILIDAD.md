# Jugabilidad: qué tomamos de The Incredible Machine y juegos parecidos

Para que un juego de inventos enganche, el ciclo **probar → mirar → arreglar → volver a probar** tiene
que ser corto, y cada corrida tiene que ser divertida de mirar aunque falle.

Revisamos qué hacen bien:
- **The Incredible Machine** (TIM)
- **Contraption Maker**
- **Crayon Physics**
- **Cut the Rope**
- **Angry Birds**
- **Peggle**

Después comparamos eso con lo que ya tiene el juego.

## Lo que el juego ya tenía (y está a la altura)

| Idea | De dónde viene | En el juego |
|---|---|---|
| Piezas fijas más piezas tuyas, inventario contado | TIM | Caja de piezas con cantidades y piezas fijas que no se mueven |
| Ver qué hace una pieza | TIM (ficha de la pieza) | Mantener apretada una pieza de la caja |
| Muchas soluciones válidas | TIM, Crayon Physics | «Solución elegante» y «Lo resolviste a tu manera» |
| Ver dónde falló | Angry Birds (la estela del tiro anterior) | Estelas, recorrido de la corrida anterior y «¡Casi!» con marca |
| Ayuda que no regala la respuesta | Cut the Rope (pistas) | Pistas en pasos y pieza fantasma recién después de muchos intentos |
| Mirar en cámara lenta | Contraption Maker | ×0,3, ×1, ×1,5 y ×2, con cámara que sigue a la pieza principal |
| Niveles «arreglá la máquina» | TIM | «¡Arreglá el invento!» |
| Modo libre y editor | TIM, Contraption Maker | Taller libre, creador de niveles y códigos para compartir |

## Lo que sumamos ahora

1. **Tocar una pieza para arreglarla** (TIM, Contraption Maker)
   - **Antes:** había que buscar el botón de parar.
   - **Ahora:** durante la corrida, tocar una de tus piezas para la máquina y te deja esa pieza seleccionada para moverla.
   - **Por qué importa:** el ciclo de prueba y error se acorta, que es lo que más pesa en estos juegos.
2. **La reacción en cadena suena como música** (Peggle, Rube Goldberg)
   - Cada pieza nueva que se suma a la cadena toca la nota siguiente de una escala que sube.
   - Muestra su número (×2, ×3…), y desde ×8 en grande.
   - Cuenta lo que se mueve o gira y también lo que «hace lo suyo»: botones, interruptores, globos, cohetes, campanas, baldes, flores, confeti.
   - Al ganar con 6 piezas o más, Chispa festeja: «¡Reacción en cadena de N piezas!».
   - Logro nuevo: **Reacción en cadena** (12 piezas en una corrida).
   - **Por qué importa:** hasta una corrida que falla es divertida de mirar, y dan ganas de armar cadenas más largas.
3. **Dejar un nivel trabado para después** (Cut the Rope, Angry Birds)
   - Después de 6 intentos sin resolverlo, un chico puede jugar el nivel siguiente.
   - Chispa lo avisa una sola vez.
   - Solo puede quedar uno pendiente, y para abrir el mundo siguiente hay que terminar todos.
   - **Por qué importa:** un chico trabado es un chico que cierra el juego. Así sigue avanzando sin regalarle la respuesta.

## Lo que proponemos para después (por impacto)

1. **Un gran final por mundo**:
   - Una máquina enorme ya armada a la que le falta una sola pieza, como premio al terminar el mundo.
   - Es el «momento video» que la gente comparte.
   - Es contenido nuevo: 10 niveles, que se arman con el editor.
2. **Niveles relámpago**:
   - Entre los niveles largos, puzzles de un minuto con 1 o 2 piezas, para que el ritmo suba y baje como en Cut the Rope.
   - Se pueden sacar de los desafíos extra que ya existen.
3. **Grabación automática de la mejor cadena**:
   - Guardar la corrida con más piezas encadenadas para mostrarla en la postal.
   - La postal ya existe: sería sumarle el número de la cadena.
4. **Probar con chicos**:
   - Medir, con la guía de `docs/PRUEBA_CON_CHICOS.md`, en qué niveles se usa el «dejar para después».
   - Esos niveles hay que hacerlos más fáciles o moverlos más adelante.

Lo que **no** tomamos, a propósito, porque choca con la política de Familias o con la idea del juego:
- rachas diarias;
- vidas o energía que se gastan;
- cronómetros con presión;
- rankings en línea.
