# anuncios

Publicaciones y anuncios de [Yayelo Store](https://yayelostore.myshopify.com).

- `publicaciones/AAAA-MM-DD/`: imágenes y video listos para subir, con sus textos en `textos.md`.
- `publicaciones/AAAA-MM-DD/fuente/`: diseño editable (HTML, CSS y fotos) y `generar.js`.

Para regenerar una publicación después de editarla (requiere Node y ffmpeg):

```
npm install
npx playwright install chromium
node publicaciones/2026-12-31/fuente/generar.js
```
