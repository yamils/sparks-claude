# Camino a la tienda (Android primero)

## 1. Nombre definitivo

"El Taller de Chispa" es provisorio. Antes de gastar en diseño o marketing hay que elegir un nombre y confirmar que esté libre. Algunas alternativas originales:

| Nombre (es) | Nombre (en) | Comentario |
|---|---|---|
| El Taller de Chispa | Spark's Workshop | El actual; "Spark" es una palabra muy usada en apps, conviene sumarle algo distintivo |
| Chispa y el Gran Invento | Spark and the Great Invention | Cuenta la historia del juego |
| Inventópolis | Inventopolis | Corto, juega con "inventar"; hay que verificar que no exista |
| Villa Tornillo | Bolt Town | Toma el pueblo de la historia |

**Cómo verificar (gratis):**
1. Buscar el nombre en Google Play y en App Store.
2. INPI Argentina, clases 9 (software) y 41 (entretenimiento y educación): portal de búsqueda de marcas.
3. USPTO (EE. UU.) en TESS y EUIPO (Europa) en eSearch.
4. Disponibilidad del dominio (.com y .com.ar) y de los usuarios en redes.

Recién con eso, registrar la marca en las clases 9 y 41. Conviene asesorarse con un agente de la propiedad industrial.

## 2. Empaquetar para Android (Capacitor)

El proyecto ya incluye `capacitor.config.json` y los scripts `android:sync` y `android:open`. En una computadora con **Android Studio** instalado:

```bash
npm install
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android          # una sola vez: crea la carpeta android/
npm run android:sync         # compila el juego y lo copia a la app
npm run android:open         # abre Android Studio
```

En Android Studio:
- **Íconos**: clic derecho en `app/res` → *New → Image Asset*, usando `public/icon-512.png`.
- **Orientación**: en `AndroidManifest.xml`, dentro de la actividad, agregar `android:screenOrientation="sensorLandscape"`.
- **Probar en la tablet**: activar la depuración USB y tocar *Run*.
- **Versión de tienda**: *Build → Generate Signed Bundle (AAB)*. Guardar la clave de firma en un lugar seguro: sin ella no se puede actualizar la app.

## 3. Ficha de Google Play

**Categoría**: Educación. **Público**: menores de 13 → programa *Diseñado para familias*.

**Descripción breve (80 caracteres)**
> Armá inventos locos y aprendé física de verdad con Chispa. Sin anuncios.

**Descripción completa**
> ¡Ayudá a Chispa a terminar el Gran Invento! En cada nivel armás un invento en cadena con rampas, pelotas, trampolines, ventiladores, imanes, poleas, engranajes, espejos y mucho más, y aprendés física sin darte cuenta: gravedad, energía, fuerzas, palancas, flotación y luz.
>
> • 80 niveles en 10 mundos, más un tutorial guiado, con dificultad que crece de a poco
> • Correas, cuerdas y cables que armás vos, electricidad, agua, luz y tres personajes con vida propia: Tornillo, Rulo y Pipa
> • Niveles de «¡Arreglá el invento!»: máquinas casi listas a las que les falta una pieza
> • Chispa te da pistas que te hacen pensar, sin decirte la respuesta
> • Una historia narrada por Chispa, con su voz
> • Cuaderno de inventos: experimentos para hacer en casa y logros
> • Tienda de estrellas: cambiá las estrellas que ganás por colores y accesorios para Chispa y por variantes de las piezas (sin plata de verdad)
> • Mirá tus inventos en cámara lenta o a velocidad ×1,5 y ×2
> • Taller libre para experimentar con todas las piezas
> • Varios jugadores en el mismo dispositivo
> • Funciona sin conexión
> • Sin anuncios, sin compras dentro del juego, sin cuentas y sin recolección de datos
>
> Pensado para chicos de 8 a 12 años y divertido para jugar en familia.

**Capturas**: las de `docs/store/` (1920×1080). Se regeneran con el script de capturas cuando cambie el juego.

**Política de privacidad**: publicar `privacidad.html`, que ya está en el sitio: `https://yamils.github.io/sparks-claude/privacidad.html`. Antes de publicar hay que completar el correo de contacto.

**Cuestionarios de la tienda**: clasificación de contenido (sin violencia ni compras), seguridad de los datos ("no se recolectan datos") y público objetivo.

## 4. Tráiler de 30 segundos (guion)

| Seg. | Imagen | Texto / voz |
|---|---|---|
| 0–3 | Portada con el invento en vivo | Chispa: "¡Hola, inventor! ¿Armamos algo loco?" |
| 3–8 | Se arrastra una tabla, se gira con dos dedos | "Arrastrá, girá, estirá…" |
| 8–14 | Cadena de dominós que prende la lámpara | "…y mirá qué pasa." |
| 14–19 | Rayo de luz rebotando en espejos, engranajes girando | "Luz, agua, imanes, cohetes." |
| 19–24 | Cuaderno: un experimento se revela | "Cada invento te enseña algo nuevo." |
| 24–28 | Escena de la Fiesta de las Chispas | "¡Ayudá a Chispa a terminar el Gran Invento!" |
| 28–30 | Logo + "Sin anuncios · Funciona sin conexión" | — |

Las tomas se pueden grabar con el propio botón **🎬 Grabar** del juego, o con la grabación de pantalla de la tablet.

## 5. Antes de lanzar

- [ ] Probar con 5 a 10 chicos que no conozcan el juego (ver `PRUEBA_CON_CHICOS.md`).
- [ ] Nombre definitivo verificado y marca en trámite.
- [ ] Correo de contacto en la política de privacidad.
- [ ] Revisión de textos en inglés por un hablante nativo.
- [ ] Prueba en al menos dos tablets Android y un celular.
- [ ] Precio: pago único sugerido de USD 4,99 a 7,99 (ver `COMERCIALIZACION.md`).

## 6. Control automático de pantallas

Cada vez que se publica (push a `main`), el flujo de GitHub Pages corre `npm run e2e` antes de subir el sitio: una prueba con Playwright (carpeta `e2e/`) abre cada pantalla y cada ventana (bienvenida, tutorial, portada, mundos, niveles, ficha, juego, victoria, cuaderno, tienda, ajustes, familias, taller libre) en 740×360, 915×412, 844×390 y 1280×800, y falla si la página necesita scroll, si una pantalla o ventana scrollea por dentro o si algún botón queda fuera de la pantalla; también revisa que en un celular vertical el juego pida girar el dispositivo. Si falla, no se publica, y las capturas de lo que falló quedan como artefacto `e2e-fit-results` del flujo. Para correrlo en la compu: `npx playwright install chromium` una vez y después `npm run e2e` (o `npm run e2e -- --project=740x360` para un solo tamaño); si ya hay un Chromium instalado, se puede usar con `PW_CHROMIUM=/ruta/a/chrome npm run e2e`.
