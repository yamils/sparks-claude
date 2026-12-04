# Logotipo · El Taller de Yamil

La **Y** de Yamil es una llave inglesa y de sus mordazas salta la chispa. Tipografía Baloo 2 ExtraBold (convertida a trazos), contorno violeta tinta y los colores del juego.

- `hoja-de-uso.png`: versiones, área de respeto, tamaño mínimo, colores y qué no hacer.
- `final/*.svg`: vectores (para imprenta, web y Canva).
  - `logo-color`, `logo-fondo-oscuro`, `logo-una-tinta`, `logo-blanco`: logo principal.
  - `logo-compacto-*`: solo «Yamil», para espacios angostos.
  - `logo-color-pt`, `logo-color-en`: «A Oficina do Yamil» y «Yamil’s Workshop».
  - `emblema-*`: la llave sola (avatar, favicon, sellos).
- `final/png/`: PNG con fondo transparente en varios tamaños y `avatar-redes-400.png`.
- `propuestas-logo.png`: las tres propuestas iniciales (se eligió la C).

| Color | Hex |
|---|---|
| Tinta | `#2D2347` |
| Naranja taller | `#FF8C42` |
| Naranja sombra | `#E8702A` |
| Oro chispa | `#FFD166` |
| Papel | `#FFF7E8` |

En el juego, el título de la portada y de la animación de entrada usan la misma llave (`src/assets/brand/y-llave.svg`, `src/ui/brand.ts`). La imagen destacada de Google Play la arma `scripts/store-art/feature.cjs` con estos SVG.

Para regenerar todo:

```sh
cd docs/logo
npm pack @fontsource/baloo-2 && tar xzf fontsource-baloo-2-*.tgz   # la tipografía (no se sube al repo)
python3 brand.py      # SVG (necesita: pip install fonttools brotli)
node export.cjs       # PNG y hoja de uso
```

## Ícono de la app

Se mantiene Chispa asomándose (`docs/store/arte/icono-fuente-1024.png`), sin la llave. La prueba con la llave como antena (`icono-con-llave.png`, `icono-llave-A/B-1024.png`, armada con `icono-llave.py`) quedó como referencia y no se usa.
