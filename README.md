# FlexBeat Pro

Entrenador rítmico de flexiones para iPhone. Vite + React + TypeScript + Tailwind CSS.

## Qué hace
- Seis ejercicios y una rutina completa, con carriles, sonido y figura de músculos activos.
- Cuenta atrás al empezar y en el descanso, con tres pitidos antes de la siguiente serie.
- Contador automático (manos libres) o manual, racha y récord guardados en el móvil.
- Funciona sin conexión.

## Subir a GitHub
1. En github.com crea un repositorio público llamado `flexbeat-pro`.
2. En **Settings → Pages → Source** elige **GitHub Actions**.
3. Sube los archivos respetando las carpetas, a la rama `main`.

Desde el ordenador:

```bash
cd flexbeat-pro
git init -b main
git add .
git commit -m "FlexBeat Pro"
git remote add origin https://github.com/TU_USUARIO/flexbeat-pro.git
git push -u origin main
```

Desde la web: **Add file → Create new file** y escribe la ruta completa como nombre
(por ejemplo `.github/workflows/deploy.yml`); las carpetas se crean solas.
No olvides `package-lock.json`: sin él falla la publicación.

4. Espera a que la pestaña **Actions** salga en verde.
5. Tu app estará en `https://TU_USUARIO.github.io/flexbeat-pro/`.

## Probar en local
Requiere Node 22.12 o superior: `npm ci` y `npm run dev`.
Pruebas: `npm test`. Compilar: `npm run build`.

## Instalar en iPhone 16 Pro Max
1. Abre la dirección en **Safari**.
2. Toca **Compartir** (puede estar dentro del botón **···**).
3. Elige **Añadir a pantalla de inicio**.
4. Deja activado **Abrir como app web** si aparece y toca **Añadir**.

Tras abrirla una vez con internet, funciona sin conexión.

## Sonido y pantalla
- Toca la pantalla una vez para activar el audio (lo exige iOS).
- Si no oyes nada, revisa el volumen y el modo silencio.
- Si la pantalla se apaga, amplía el bloqueo automático en Ajustes.

## Seguridad
- **Superficie:** firme y antideslizante. Evita calcetines sobre suelo liso.
- **Muñecas:** dedos abiertos, peso repartido; si molestan, usa agarres o puños.
- **Hombros:** codos a unos 30–60° del tronco; no fuerces la profundidad.
- **Pliométricas:** solo si haces al menos 15 flexiones limpias; aterriza con codos flexionados.
- Para si notas dolor articular, mareo o dolor en el pecho.

## Legibilidad en el suelo
Apoya el móvil en vertical contra la pared, a 50–80 cm de la cabeza, con brillo alto
y sin reflejos. Guíate por el sonido para no levantar el cuello.
