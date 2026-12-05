# Tráiler del juego (30 s)

Se arma con partidas reales (los grandes finales con las cadenas más largas) y placas con la tipografía y los colores del juego. Sale en dos formatos: `docs/store/video/trailer-horizontal.mp4` (1280×720, para la ficha de Google Play vía YouTube) y `trailer-vertical.mp4` (720×1280, para Reels, Shorts, TikTok y estados).

Pasos (en una carpeta de trabajo, con el juego corriendo en `npx vite --port 5199`):

1. `node clips.cjs g1,g5,g6,g9,g10`: graba cada nivel resuelto (`raw-<id>.webm`) y dónde está el tablero (`raw-<id>.json`).
2. `chispa.svg`: el dibujo de Chispa (`chispaSVG(300, 'happy')` de `src/render/mascot.ts`, con `xmlns`).
3. `node cards.cjs`: placas de apertura y cierre y los textos de cada toma.
4. `bash build.sh`: recorta el tablero, superpone los textos y une todo con ffmpeg.

El video no tiene sonido (la grabación del navegador no lo captura). Para publicarlo conviene sumarle música libre de derechos, por ejemplo de la Biblioteca de audio de YouTube.
