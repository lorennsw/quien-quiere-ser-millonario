# ¿Cuánto sabés del Underground Argentino?

Concurso de preguntas estilo «¿Quién quiere ser millonario?» en un estudio de TV 3D, ambientado en el underground argentino.
Corre directo en el navegador (ordenador): Three.js, sin build ni dependencias de instalación.

## Jugar en local

```bash
python3 -m http.server 8000
# abrir http://localhost:8000
```

(Necesita servirse por HTTP porque usa módulos ES; no funciona abriendo `index.html` con doble clic.)

## Publicar en GitHub Pages

Settings → Pages → **Deploy from a branch** → rama `main`, carpeta `/ (root)`. No requiere GitHub Actions.

## Estructura

| Archivo | Qué hace |
|---|---|
| `index.html`, `css/style.css` | Menú, HUD de TV (escalera de premios, comodines, preguntas) |
| `js/stage.js` | Estudio 3D, público, luces, cámara cinematográfica e intro |
| `js/characters.js` | Concursante y presentador (rig de articulaciones, poses, expresiones) |
| `js/game.js` | Lógica del concurso, comodines, presentador |
| `js/questions.js` | **Banco de preguntas** (editable) |
| `js/audio.js` | Música, efectos y voz (WebAudio / SpeechSynthesis) |
| `vendor/three/` | Three.js r160 (local, sin CDN) |

## Preguntas

Solo se usan artistas de la lista del proyecto y datos de fichas públicas (Spotify, Apple Music, Album of the Year, Rate Your Music, MusicBrainz, Wikipedia). Rageylo figura como LoLo. Sin datos: El Bana y Prodfresko.
Para agregar preguntas, ver el encabezado de `js/questions.js`.

## Voz del presentador (ElevenLabs)

El juego reproduce `audio/voice/<clave>.mp3` cuando existe; si no, usa la voz del navegador.

1. `node tools/voice-lines.mjs` genera `audio/voice/lines.json` (clave + texto de cada frase).
2. Por cada entrada, generar el audio con ElevenLabs y guardarlo como `audio/voice/<clave>.mp3`.
3. Agregar las claves grabadas a `audio/voice/index.json` (array de strings).

Si cambian las preguntas o las frases, volver a correr el paso 1 y grabar solo las claves nuevas.
