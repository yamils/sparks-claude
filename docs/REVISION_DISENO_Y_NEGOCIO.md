# Revisión de diseño, flujo y negocio (diciembre 2026)

Capturas de las 58 pantallas a 844×390 (un celular común en horizontal). Se pueden regenerar con
`SHOTS=<carpeta> npx playwright test -c e2e --project=844x390 e2e/fit.spec.ts`.

## Ya corregido en esta tanda

- **Cuenta para adultos**: queda solo donde algo sale de la app, que es lo que pide la política de
  Familias de Google:
  - links externos;
  - compartir;
  - guardar o compartir la postal;
  - copia de seguridad.

  Para familias, Borrar progreso, borrar jugador, pausas, límite diario y "seguir hoy" ya no la piden.
  Borrar sigue pidiendo "¿seguro?".
- **Mapa de mundos y niveles**: en celulares quedaba una columna vacía, porque el paginador contaba
  cuántas tarjetas entraban antes de achicarlas. Ahora entran 4 mundos por pantalla en vez de 3, y
  se necesitan menos páginas.
- **Texto del límite diario**: ya no dice "solo un adulto puede seguir".
- **Boca en boca**: en Para familias › Aprender hay dos botones nuevos, "⭐ Calificar en Google Play" y
  "💌 Recomendar a otra familia". Este último usa la hoja de compartir del teléfono con el link de la
  página. Los dos pasan por la cuenta para adultos.

## Segunda tanda (hecho)

- **Íconos**: 12 íconos nuevos de Canva (jugadores, copia de seguridad, pantalla completa, instalar, candado, llave, estrella, caja de herramientas, tacho, sobre, restaurar, cohete) reemplazan los emoji de menús, candados, jugadores y premios.
- **Victoria en dos tiempos**: primero Chispa, las estrellas y un «Siguiente» grande con cohete; los detalles entran uno por uno (sin animación con «Menos movimiento»).
- **Onboarding**: «Soy inventor / Soy inventora» son botones grandes; Chispa se achica en pantallas bajas para que todo entre más grande.
- **El taller completo (US$ 3,99)**: mundos 1 a 3 gratis; pantalla de compra con ilustración de Canva, pregunta para adultos y «Ya lo compré».
- **Ficha de Play** en es, en y pt-BR (`docs/store/FICHA.md`) y capturas e imagen destacada traducidas (`docs/store/play/<idioma>/`).

## Pendientes de diseño

1. **Paneles de texto para adultos** (Para familias, Privacidad): pasar a tarjetas cortas con un ícono cada una.
2. **Primer arranque**: pedir el nombre después del tutorial para llegar antes al primer invento.

## Negocio: descargas e ingresos

### Modelo elegido: gratis más un único pago "Taller completo" (US$ 3,99, ya implementado)

- **Gratis**: tutorial, mundos 1 a 3, taller libre, creador de niveles y desafío semanal. Tiene que ser
  un juego completo y generoso: es lo que genera reseñas y boca en boca.
- **Pago único** (sugerido USD 3,99–4,99, con precios por país en Play): los mundos 4 a 10 y todo lo
  que venga después.
  - Sin suscripción, sin publicidad y sin monedas pagas. Es lo que más valoran los padres y lo que
    mejor encaja con la política de Familias.
  - La compra va con Play Billing, detrás de la cuenta para adultos, con una pantalla clara de qué
    incluye y "Restaurar compra".
- **Textos actualizados**: la app (Privacidad), la política de privacidad, la presentación y la ficha ya hablan de la compra opcional. En los formularios de Play hay que declararla (ver `docs/PUBLICAR.md` › 2.4).
- **Ingreso extra opcional**: un "pack para escuelas" con los imprimibles (diplomas, cuaderno,
  colorear) vendido aparte, fuera de la app.

### Descargas

1. **Insignia "Aprobada por profesores"** (Teacher Approved) en la pestaña Niños de Play. Es la
   palanca más grande para una app educativa. Requisitos:
   - estar en el programa de Familias;
   - sin publicidad agresiva;
   - calidad pedagógica.

   El juego ya cumple casi todo. Se pide desde la Play Console.
2. **Ficha optimizada (ASO)**, en es, en y pt-BR. Brasil y Latinoamérica son mercados enormes con poca
   oferta de calidad en portugués y español.
   - **Título**: "El Taller de Yamil: física para chicos".
   - **Descripción corta** con las palabras que busca la gente: juego de física, inventos, STEM, 6 a
     12 años, sin publicidad.
   - **Capturas** con frases grandes y un video de 30 s (ya están en `docs/store/`).
3. **Reseñas**: además del botón nuevo, más adelante se puede pedir la reseña con la API de Play
   (In-App Review), solo en el perfil adulto y después de un buen momento.
4. **Contagio entre chicos**: los códigos de niveles y la postal ya existen. Un "Desafiá a un amigo"
   en la pantalla de victoria (con la cuenta para adultos) los haría más visibles.
5. **Escuelas y docentes**: los imprimibles con QR ya llevan a la app. Repartirlos en grupos de
   docentes y familias es marketing de costo cero.

### Pendiente

- El **email de contacto** para la política de privacidad y la ficha de Play.
- Crear el producto `taller_completo` en Play Console (pasos en `docs/PUBLICAR.md` › 3.1).
