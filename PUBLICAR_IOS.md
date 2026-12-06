# Publicar en iPhone y iPad (App Store)

El juego ya tiene su proyecto de iOS en `ios/` (Capacitor 8, sin CocoaPods: usa Swift Package Manager). Es el mismo juego que en Android: misma partida, mismos idiomas, horizontal, sin anuncios ni compras. Lo que cambia es lo propio de Apple: hace falta una Mac y una cuenta de desarrollador.

Lo que en iOS no está: el guardado en la nube de Google Play Juegos (es de Android; en iOS la copia de seguridad se hace con el archivo, el código o compartiendo) y el botón «Atrás» de Android (en iPhone se usa el botón de volver de cada pantalla).

## 1. Lo que hace falta (una vez)

1. **Una Mac** con macOS reciente y **Xcode** (gratis, desde la App Store de la Mac).
2. **Cuenta de Apple Developer**: <https://developer.apple.com/programs/> (USD 99 por año). Conviene hacerla a nombre de la organización si el juego se publica como institución (pide número D-U-N-S, que es gratis pero tarda unos días); si no, a nombre personal.
3. **Node.js 20+** en la Mac.

## 2. Preparar el proyecto en la Mac

```sh
git clone <repositorio> && cd <repositorio>
npm ci
npm run build          # arma el juego en dist/
npx cap sync ios       # copia el juego al proyecto de iOS
npx cap open ios       # abre Xcode
```

Cada vez que cambie el juego: `npm run build && npx cap sync ios` y volver a compilar en Xcode.

## 3. En Xcode

1. Elegir el proyecto **App** → pestaña **Signing & Capabilities** → **Team**: tu cuenta de desarrollador. El **Bundle Identifier** es `com.tallerdeyamil.app` (el mismo que en Android).
2. **General** → **Version** `1.0.0` y **Build** `1` (cada envío nuevo sube el Build).
3. Ya viene configurado: solo horizontal (iPhone y iPad), sin barra de estado, pantalla completa, ícono de Chispa y pantalla de carga con el color del juego.
   También: el ciclo de vida UIScene (`SceneDelegate.swift`, que Xcode 27 exige desde abril de 2027), el manifiesto de privacidad `PrivacyInfo.xcprivacy` (sin rastreo ni datos recolectados; declara la lectura de fechas de archivos propios que hace el plugin de archivos) y el texto que iOS pide para «Guardar video» en Fotos desde compartir.
   Antes de subir: **Product › Archive**, y en el Organizer, clic derecho en el archivo › **Generate Privacy Report** para revisar que no falte nada.
4. Probar en el simulador (un iPhone chico y un iPad) y, si se puede, en un iPhone real conectado por cable.

## 4. Crear la app en App Store Connect

En <https://appstoreconnect.apple.com> → **Apps** → **+** → **Nueva app**:

- Plataforma iOS · Nombre: **El Taller de Yamil** · Idioma principal: Español (México o España; el texto del juego es rioplatense) · Bundle ID: `com.tallerdeyamil.app` · SKU: `taller-de-yamil`.
- **Precio**: gratis. **Disponibilidad**: todos los países.
- **Categoría**: Educación (secundaria: Juegos › Rompecabezas).
- **Categoría para chicos (Kids)**: sí, franja **6 a 8** o **9 a 11** años (Apple pide una sola: recomendamos 9 a 11, que es la del público principal). Requisitos que el juego ya cumple: sin anuncios, sin compras, sin datos personales que salgan del dispositivo, y los enlaces externos y el correo de comentarios están detrás de la pregunta para adultos.
- **Privacidad de la app** (las «etiquetas nutricionales»): **No se recopilan datos**. Política de privacidad: la página `privacidad.html` publicada (la misma URL que en Google Play).
- **Clasificación por edad**: responder el cuestionario: todo «Ninguno» → 4+.

## 5. Textos e imágenes de la ficha

- Descripción, subtítulo y palabras clave: los textos de la ficha de Google Play (`scripts/store-listing.py`) en español, inglés, portugués, francés e italiano. Subtítulo (30 caracteres), por ejemplo: «Inventos locos, física real».
- **Capturas**: Apple pide para iPhone de 6,9" (2868 × 1320, horizontal) y para iPad de 13" (2752 × 2064 o 2064 × 2752). Se sacan en el simulador de Xcode (⌘S) con el juego en las mismas pantallas que las capturas de Play.
- Ícono: lo toma de la app (no hay que subirlo aparte).

## 6. Subir y enviar a revisión

1. En Xcode: elegir **Any iOS Device (arm64)** → **Product › Archive** → **Distribute App** → **App Store Connect** → **Upload**.
2. En App Store Connect, en la versión: elegir ese build, completar la información para la revisión (contacto y una nota: «Juego educativo de física para chicos. Sin cuentas, sin anuncios, sin compras. La pregunta para adultos protege ajustes, enlaces externos y el correo de comentarios.»).
3. **Probar antes con TestFlight** (recomendado): pestaña TestFlight → agregar testers por correo (familias de la prueba); instalan la app TestFlight y el juego.
4. **Enviar a revisión**. Apple suele responder en uno a tres días.

## 7. Después

- Al publicar, avisar el enlace de la App Store para sumarlo a `public/app.html` y al cierre de los videos compartidos (hoy dicen «Gratis en Google Play»).
- Cada actualización: subir **Version** o **Build**, `npm run build && npx cap sync ios`, **Archive** y subir. Las novedades de la versión salen de `src/news.json`, como en Play.
