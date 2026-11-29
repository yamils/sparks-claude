# El Taller de Chispa · *Spark's Workshop*

Un juego de inventos para aprender física: cada nivel es un problema que se resuelve armando una máquina en cadena con piezas de la vida diaria (rampas, pelotas, trampolines, ventiladores, imanes, balancines, dominós…). Inspirado en el género de puzzles de máquinas de Rube Goldberg, con nombre, personaje, arte, piezas y niveles **100% originales**.

Pensado para chicos de 7 a 12 años, idealmente jugando con un adulto. Bilingüe (español rioplatense e inglés).

## Qué incluye

- **20 niveles** en 4 mundos, cada uno centrado en un concepto:
  1. *El Patio*: gravedad, rampas, inercia, rozamiento.
  2. *La Juguetería*: rebotes, energía elástica, conservación de la energía.
  3. *El Taller del Viento*: flotación, fuerzas, F = m·a, imanes, circuitos.
  4. *La Fábrica*: palancas, reacciones en cadena, causa y efecto.
- Al ganar, cada nivel muestra **"¿Qué pasó acá?"** (el concepto en 2 frases) y **"Probalo en casa"** (un experimento real).
- **Herramientas de laboratorio**: cámara lenta, rastro de la trayectoria, flechas de velocidad y gravedad de la Tierra, la Luna, Júpiter o el espacio.
- **Taller libre** (sandbox) con todas las piezas.
- **Editor de niveles** con objetivos, inventario, prueba y **códigos para compartir** (`CHISPA1:…`).
- **3 estrellas por nivel**: completar + 2 chispas opcionales.
- Funciona en navegador, tablet y celular (mouse y táctil). Es una **PWA instalable** y funciona **sin conexión**.
- **Privacidad total**: sin cuentas, sin publicidad y sin red. El progreso se guarda en el dispositivo.
- Sonido y música **sintetizados** en el navegador: no hay audio de terceros que licenciar.

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # tests de física y de los 20 niveles
npm run build      # versión de producción en dist/
```

Atajos útiles en desarrollo: `?level=w2-3` abre un nivel y `?level=w2-3&solution=1` lo carga con la solución de referencia.

## Calidad de los niveles (tests automáticos)

`tests/levels.test.ts` verifica, para **cada** nivel:

- que la solución de referencia gana;
- que **no** se puede ganar sin hacer nada;
- que la solución sigue funcionando si las piezas se colocan **±10 px corridas** (los chicos arrastran con el dedo de forma imprecisa);
- que la solución respeta el inventario, que no hay piezas superpuestas y que todos los textos están en los dos idiomas.

## Estructura

```
src/core/       motor (sin DOM): simulación, piezas, geometría, tipos
src/render/     arte vectorial (Canvas) y renderizador
src/ui/         pantallas, modales, íconos
src/levels/     datos de los 20 niveles
src/game.ts     vista de juego: construir, arrastrar, simular
scripts/        herramientas de diseño de niveles (ver docs/NIVELES.md)
docs/           diseño del juego y hoja de ruta comercial
```

Ver también [docs/DISENO.md](docs/DISENO.md), [docs/NIVELES.md](docs/NIVELES.md) y [docs/COMERCIALIZACION.md](docs/COMERCIALIZACION.md).
