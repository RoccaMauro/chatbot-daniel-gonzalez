# Bot Daniel González Presidente

Chat de campaña (sin IA, basado en palabras clave) hecho con HTML + CSS + JS y Vite.

## Empezar

```bash
npm install
npm run dev       # servidor local con recarga automática
npm test          # tests del buscador de palabras clave
npm run build     # genera la carpeta dist/ lista para publicar
npm run format    # ordena el código con Prettier
```

Requiere Node 18 o superior.

## Dónde se toca cada cosa

| Quiero cambiar…                                  | Archivo                          |
| ------------------------------------------------ | -------------------------------- |
| Textos de respuestas, botones, palabras clave    | `js/content.js`                  |
| Lugar y horario de votación (`LUGAR`, `HORARIO`) | `js/content.js` (arriba de todo) |
| Cómo se elige la respuesta                       | `js/matcher.js`                  |
| Render del chat, botones y flechas               | `js/app.js`                      |
| Colores y estilos                                | `css/styles.css`                 |
| Imágenes                                         | `public/img/`                    |

Para sumar un tema nuevo: agregalo en `T`, creá su botón en `CHIPS` y sus palabras en `CLAVES`
(el orden importa solo en caso de empate). Después corré `npm test`, que avisa si falta algún tema o imagen.

## Publicar

Subí el contenido de `dist/` (después de `npm run build`) a Netlify, Vercel, GitHub Pages o similar.
Una vez que tengas la URL final, poné en `index.html` `og:image` (y opcionalmente `og:url`) como URL
**absoluta**, así WhatsApp muestra la placa al compartir el link.
