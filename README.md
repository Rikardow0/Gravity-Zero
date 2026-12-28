# Gravity Zero 🎪

App de entrenamiento con diseño de carpa de circo: plan y sesión del día, circuito A/B/C/D,
protocolos, nutrición/calorías e historial deportivo. Separada de
[Grimorio](https://github.com/Rikardow0/Grimorio).

## Desarrollo
```bash
bun install            # o npm ci
npm run build:app      # genera index.html, public/gravity-zero-standalone.html, manifest y sw
npm test               # pruebas
npm run build          # vite build → dist/ (lo que publica GitHub Pages)
```
La app es JS vanilla generado por `scripts/build-grimorio.mjs` desde `scripts/template/`
(`app.js`, `training.js`, `styles.css`). Diseño: `public/assets/brand/`.

## Datos y Firebase
Usa **el mismo proyecto de Firebase y login de Google que Grimorio** (`firebase-applet-config.json`),
por lo que tus datos de entrenamiento existentes se conservan (`users/{uid}/profiles/{pid}/sections/core`).

- Grimorio y Gravity Zero comparten ese documento `core`: evita editar en ambas apps a la vez
  (gana la última escritura). Cada app conserva las claves que no conoce.
- Añade el dominio de GitHub Pages en Firebase Auth → *Authorized domains* si no está.
- En local (sin login) se guarda en `localStorage` con prefijo `gz:`; los datos locales de Grimorio se leen una vez como respaldo.
- El asistente de IA (`/api/ai/analyze-excel`) requiere el servidor (`npm run dev`); GitHub Pages no lo incluye.
