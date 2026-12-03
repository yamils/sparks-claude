# Hoja de ruta para publicar y vender

## 1. Propiedad intelectual (antes de gastar en marketing)

- **No usar "The Incredible Machine"** ni nada que lo evoque (nombre, logo, piezas o personajes icónicos). La mecánica de puzzles de máquinas no se puede registrar; la marca y el arte, sí. Este proyecto es 100% original.
- **Nombre**: "El Taller de Yamil / Yamil’s Workshop / A Oficina do Yamil" (antes "El Taller de Chispa"). Antes de lanzar hay que buscarlo en INPI (Argentina), USPTO, EUIPO y en las tiendas, y registrarlo en las clases 9 y 41. Conviene tener 2 o 3 alternativas.
- Todo el arte, el código y el sonido son propios. La única dependencia es Matter.js (licencia MIT): hay que incluir su aviso de licencia en los créditos.

## 2. Legal y privacidad infantil

El juego ya cumple lo más difícil: **no recolecta datos**, no tiene cuentas, publicidad ni red. Eso simplifica mucho:
- **COPPA** (EE. UU.), **GDPR-K / UK Age Appropriate Design Code** y la **Ley 25.326** (Argentina): publicar una política de privacidad que diga exactamente eso.
- **Apple Kids Category** y **Google Play "Designed for Families"**: sin analytics de terceros, sin links externos sin control parental. Si algún día se agrega telemetría, tiene que ser propia, anónima y opcional (opt-in).

## 3. Plataformas (el mismo código sirve para todas)

| Plataforma | Cómo | Esfuerzo |
|---|---|---|
| Web (itch.io / sitio propio) | `npm run build` y subir `dist/` | Horas |
| iOS / Android | [Capacitor](https://capacitorjs.com) empaqueta la PWA como app nativa | 1–2 semanas, con íconos, splash y revisión de las tiendas |
| Steam (PC/Mac) | Tauri o Electron, más controles con mouse pulidos | 1–2 semanas |
| Escuelas | Licencia por aula, con el mismo build web | Más adelante |

## 4. Modelo de negocio recomendado

**Gratis + un único pago «El taller completo» (US$ 3,99 en Android)**: los mundos 1 a 3 son gratis y el resto se abre con una sola compra, sin suscripción ni monedas pagas. En Steam conviene un pago único de US$ 9,99 a 14,99. Es lo que mejor ven padres y escuelas y lo que habilita las categorías infantiles de las tiendas. Para crecer después: expansiones con mundos nuevos (DLC de pago único) y licencias escolares.

## 5. Qué falta para una versión 1.0 comercial

1. **Playtesting con chicos** (empezar por casa): observar sin ayudar, anotar dónde se traban y cronometrar cada nivel. La meta es que el 80% resuelva cada nivel sin pistas en menos de 5 minutos.
2. **Contenido**: llegar a unos 40 niveles (6 mundos) y sumar piezas nuevas (cuerdas y poleas, engranajes, imanes con polos, agua y flotación, cohete y acción-reacción, lupa y luz).
3. **Pista progresiva**: hoy la pista es un texto. La siguiente versión puede mostrar un "fantasma" de una pieza de la solución de referencia (ya está en los datos).
4. **Arte y sonido final**: el estilo actual es consistente y propio. Para la tienda conviene un pase de un ilustrador (fondos, Chispa animado) y un músico (tema principal).
5. **Narración por voz** de los textos, para lectores que recién empiezan.
6. **Galería comunitaria** de niveles: hoy se comparten con códigos. Un servidor moderado se puede agregar más adelante, con cuidado por la privacidad infantil.
7. Capturas, tráiler de 30 segundos y la ficha de cada tienda.
