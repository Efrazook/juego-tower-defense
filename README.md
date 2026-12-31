# The Last Seed - Tower Defense

**Jugar:** https://efrazook.github.io/juego-tower-defense/

Juego de defensa de torres. Construye torres en los puntos con banderín, mejóralas y resiste 12 oleadas para que nadie llegue al brote.

`index.html` es el juego completo y no necesita instalación. En el teléfono se juega en horizontal: arrastra para mover el mapa y usa dos dedos para acercarlo.

En `fuente/` está el código: `reglas.js` (torres, enemigos, oleadas), `dibujo.js` (mapa y dibujos), `principal.js` (botones y sonido), `mundo.js` (mapa del mundo) y `base.html`. `python3 armar.py` genera `index.html`, y `node equilibrio.js 1` simula partidas para ajustar la dificultad. `mapa_gen.html` pinta el fondo del mapa y guarda `mapa.json`.
