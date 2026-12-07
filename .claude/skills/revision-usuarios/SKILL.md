---
name: revision-usuarios
description: >
  Revisión del juego con los ojos de quienes lo usan: un chico de 6-7 años que todavía no lee
  bien, uno de 9-11 que busca desafío, una familia que decide si lo instala y lo configura, y una
  docente que lo usa en clase. Recorre el juego en un teléfono (Playwright), saca capturas y
  mediciones de cada pantalla, y cada persona devuelve problemas concretos con su gravedad. Usar
  antes de publicar una versión, después de cambiar pantallas o el arranque, o cuando se pida
  «revisión de usuarios», «probalo como un chico», «qué vería una familia».
---

# Revisión de usuarios finales

Una revisión barata y repetible, sin reemplazar a chicos de verdad: encuentra lo evidente
(textos que un chico no lee, botones chicos, pasos de más, nada que diga qué salió mal) para
que las pruebas con familias reales se gasten en lo que una máquina no puede ver.

## 1. Recorrer el juego

```bash
REVISION=1 npx playwright test -c e2e --project=revision --trace off --reporter=line
# otro idioma de los perfiles guardados: REVISION_LANG=pt (la bienvenida sale en el idioma del navegador)
```

`e2e/revision.spec.ts` deja en `e2e/revision-out/` (no se versiona) una captura por pantalla y
`tour.json` con, para cada una: palabras visibles, el bloque de texto más largo, letra más
chica, botones, el botón más chico, botones de menos de 44 px, botones sin nombre y botones que
son solo una palabra (sin dibujo). Recorridos: `chico` (dispositivo nuevo, primer nivel: falla,
pista, gana), `vuelve` (portada, mundos, un nivel de la mitad), `familia` (presentación web,
Para familias, Ajustes, la pregunta de grandes, copia, jugadores), `docente` (modo clase, turno,
de a dos). Un paso que no se pudo alcanzar queda como `--…` con el error: también es un hallazgo
(o el recorrido quedó viejo: arreglarlo).

## 2. Mirar con cada persona

Cada persona mira **sus** capturas (las de su recorrido y las que le importan de los otros) y
`tour.json`, y responde sus preguntas de `personas.md`. Si hay subagentes, una por persona en
paralelo (es lectura de imágenes: no necesitan el código). A cada una pasarle: la ruta de las
capturas, su ficha de `personas.md` y el formato de salida. Las personas no inventan: si algo no
se ve en las capturas, lo dicen como duda, no como problema.

Formato de salida, uno por hallazgo:

```
- [gravedad] pantalla(s): problema → qué haría la persona → arreglo sugerido
```

Gravedad: **bloquea** (no puede seguir o se va), **frena** (se confunde, pide ayuda, tarda),
**detalle** (lo nota pero sigue). Máximo 8 por persona, los más graves primero.

## 3. Juntar y decidir

1. Juntar los hallazgos repetidos (dos personas que tropiezan con lo mismo suben de gravedad).
2. Verificar cada uno en el código o en el juego antes de aceptarlo: una captura puede engañar
   (una animación a mitad, un paso del recorrido mal hecho).
3. Separar: **arreglar ahora** (bloquea o frena, arreglo chico), **proponer** (cambios de diseño
   que decide el dueño del juego), **descartar** (con el porqué).
4. Arreglar, correr `npx tsc --noEmit`, `npx vitest run` y la batería e2e, y **volver a correr el
   recorrido** para ver que el hallazgo se fue y no apareció otro.
5. Dejar el resultado en `docs/revisiones/AAAA-MM-DD.md`: hallazgos, qué se arregló, qué quedó
   propuesto y las mediciones antes y después.

## Reglas del juego que la revisión respeta

- Es para chicos: nada de presión, ni comparaciones que avergüencen, ni pedirles datos.
- Lo que sale de la app (compartir, copias, enlaces) pasa por la pregunta de grandes; el resto no.
- Las pantallas no se desplazan y entran en 740×360 (ver `e2e/fit.spec.ts`): un arreglo no puede
  romper eso.
- Los textos van en los 5 idiomas (`tests/languages.test.ts`).
