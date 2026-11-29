# Cómo diseñar niveles

Los niveles están en `src/levels/index.ts` como datos. Cada uno tiene piezas fijas (`parts`), inventario del jugador (`inventory`), objetivos (`goals`), textos en es/en y una **solución de referencia** (`solution`) que usan los tests.

Coordenadas: el tablero mide 1280×800 y el piso está en y=772. Ángulos en grados, en sentido horario. Una canasta apoyada en el piso va en y=740.

## Herramientas (`scripts/`)

Usan su propia configuración: `npx vitest run -c scripts/vitest.config.ts scripts/<tool>.test.ts`

| Herramienta | Para qué | Ejemplo |
|---|---|---|
| `tune` | Estado de todos los niveles (gana, chispas, ¿se gana sin jugar?) | `LEVEL=w2 TRACE=1 … tune.test.ts` |
| `grid` | Prueba **todas** las posiciones de una pieza y mide cuánto perdona el nivel | `LEVEL=w1-4 IDX=0 X=200,560,20 Y=200,560,20 A=0,15,30 W=200,360 … grid.test.ts` |
| `solve` | Descenso coordinado con objetivo "qué tan cerca estuvo": encuentra soluciones aunque todavía no gane | `LEVEL=w2-3 ROUNDS=3 … solve.test.ts` |
| `robust` | Mueve la solución al centro de la zona ganadora | `LEVEL=w4-4 … robust.test.ts` |
| `search` | Búsqueda aleatoria alrededor de la solución | `LEVEL=w1-1 N=300 … search.test.ts` |
| `setlevel.py` | Reemplaza un campo de un nivel desde la terminal | `python3 scripts/setlevel.py w1-2 solution "[…]"` |

## Reglas que aprendimos

- La pelota de goma que cae de muy alto rebota de forma caótica: conviene que arranque cerca de donde va la primera rampa.
- Para entrar en una canasta elevada, poné una **pared de respaldo** detrás. Perdona muchísimo.
- El balancín lanza hacia el lado donde cae el peso.
- Separación de dominós: 50 px.
- Un primer nivel de mundo debería tener cientos de colocaciones ganadoras en `grid`. Uno final puede tener unas decenas.
