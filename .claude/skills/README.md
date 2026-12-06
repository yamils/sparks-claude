# Skills del proyecto

Guías para Claude Code (solo Markdown, sin scripts), elegidas para El Taller de Yamil (TypeScript + Vite + matter-js + Capacitor 8). Se cargan solas cuando el tema aparece.

## Diseño de juegos: `gamedev-skills/awesome-gamedev-agent-skills`
Commit `523eb36dee00ab9c4c1d7a5eff1406e49ea5bc10`, Apache-2.0 (`LICENSE-` y `NOTICE-awesome-gamedev-agent-skills`).
- `physics-tuning`: paso fijo, efecto túnel, amortiguación, iteraciones.
- `game-feel`: sacudón, hit-stop, squash & stretch, tweens.
- `game-ui-ux`: escalado, zonas seguras, accesibilidad.
- `audio-design`: buses, volumen, ducking, variación.
- `save-systems`: guardado seguro y migraciones versionadas.
- `create-game-assets`: dirección de arte (el estilo como contrato, familias coherentes, revisar cada pieza en su contexto). Sin sus scripts de Python: la referencia del juego es `docs/ESTILO.md`.

Sus ejemplos de código son de Godot y Unity: se toman los principios y se aplican a matter-js y al DOM. El juego ya usa paso fijo (120 por segundo en `src/game.ts`), hit-stop, cámara lenta y guardado con saneamiento y versiones (`src/storage.ts`). Quedó afuera `level-design`, pensado para plataformas y mapas con llaves.

## Capacitor: `Cap-go/capgo-skills`
Commit `e98be5f`, MIT (`LICENSE-capgo-skills`). Copiadas como skills del proyecto (no el plugin), solo estas:
- Publicación: `capacitor-apple-review-preflight` (antes de enviar a Apple) y `capacitor-app-store` (fichas de App Store y Google Play).
- Calidad: `capacitor-accessibility`, `capacitor-performance`, `capacitor-security`, `capacitor-testing`, `debugging-capacitor`.

El juego se queda en Capacitor 8. No se usa el CLI `@capgo/cli` (AGPL) ni las actualizaciones en vivo de Capgo, aunque alguna guía los mencione.
