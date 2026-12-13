# Carlos Gutiérrez · Tecnología aplicada

Sitio personal y blog de **Carlos Mario Gutiérrez Castro**, cofundador de PULSE junto a Nicolás Quiceno. Reúne el portafolio, los servicios, la experiencia y nueve artículos técnicos sobre web, NFC, códigos QR, IA, software, mantenimiento y operaciones críticas. Los servicios incluyen redes sociales, campañas publicitarias y políticas, asesoría tecnológica y contable, cámaras de seguridad, sistemas operativos, licencias, rendimiento, encriptación y soporte remoto.

El sitio es estático: HTML, CSS y JavaScript sin frameworks ni dependencias. Incluye una versión PDF del blog lista para descargar y compartir.

**Sitio publicado:** https://carmgc01.github.io/carlos-gutierrez/  
**Blog en PDF:** https://carmgc01.github.io/carlos-gutierrez/blog/carlos-gutierrez-blog.pdf

## Contenido

| Archivo | Qué contiene |
| --- | --- |
| `index.html` | Página de presentación: perfil, servicios, proyectos, proceso, blog y contacto. |
| `blog/index.html` | Blog completo con nueve artículos, índice y portada de impresión. |
| `blog/carlos-gutierrez-blog.pdf` | Blog en PDF con portada, perfil, proyectos, artículos y contacto. |
| `404.html` | Página de error con la misma identidad visual. |
| `assets/css/site.css` | Identidad visual, diseño responsive, animaciones y estilos de impresión. |
| `assets/js/boot.js` | Activa las animaciones antes de pintar la página. |
| `assets/js/site.js` | Menú móvil, aparición al scroll, progreso de lectura e índice activo. |
| `assets/img/` | Capturas de los proyectos y retratos de Carlos Gutiérrez. |
| `assets/fonts/` | DM Sans, Space Grotesk y DM Mono servidas localmente. |
| `tools/build-pdf.mjs` | Regenera el PDF con Chromium y el protocolo DevTools. |
| `sitemap.xml` | Mapa del sitio para buscadores. |
| `.github/workflows/pages.yml` | Publicación automática en GitHub Pages. |

## Vista previa local

```bash
cd carlos-gutierrez
python3 -m http.server 8099
```

Abre `http://localhost:8099/`. El blog está en `http://localhost:8099/blog/`.

## Regenerar el PDF

Requiere Node.js 18+ y Chromium (o Google Chrome) instalado.

```bash
node tools/build-pdf.mjs
```

El script abre el blog en modo headless, espera las fuentes, imprime con fondos y guarda el resultado en `blog/carlos-gutierrez-blog.pdf`. Si Chromium está en otra ruta:

```bash
CHROME=/usr/bin/google-chrome node tools/build-pdf.mjs
```

## Publicar en GitHub Pages

El sitio ya está publicado en **https://carmgc01.github.io/carlos-gutierrez/** mediante el flujo `.github/workflows/pages.yml`, que se ejecuta en cada push a `main`.

Si necesitas recrearlo desde cero:

1. Crea el repositorio y sube el contenido:

```bash
git init
git add .
git commit -m "Sitio personal y blog de Carlos Gutiérrez"
git branch -M main
git remote add origin https://github.com/carmgc01/carlos-gutierrez.git
git push -u origin main
```

2. En GitHub, entra a **Settings → Pages** y selecciona **GitHub Actions** como fuente. El flujo `pages.yml` también puede habilitarlo automáticamente.
3. Espera la acción **Deploy to GitHub Pages**. La URL queda en la pestaña **Actions** y en **Settings → Pages**.

La URL es `https://carmgc01.github.io/carlos-gutierrez/`. Si cambias de usuario o de nombre de repositorio, actualiza `canonical`, `og:url` y `og:image` en `index.html` y `blog/index.html`, además de `sitemap.xml` y `robots.txt`.

## Personalizar

- **Contacto:** busca `carmgc01@gmail.com` y `573246449204` en `index.html`, `blog/index.html` y el perfil del PDF. Los datos de Nicolás Quiceno (`nqm0715@gmail.com` y `573246873387`) están en la sección de contacto y en el perfil del PDF.
- **Proyectos:** edita las tarjetas de la sección `#proyectos` en `index.html` y las capturas en `assets/img/`.
- **Blog:** los artículos están en `blog/index.html`, uno por `<article class="post" id="...">`. El índice del blog y el índice del PDF deben actualizarse si agregas o quitas artículos.
- **PDF:** después de cambiar el contenido, ejecuta `node tools/build-pdf.mjs`.
- **Colores y tipografía:** todo está en `:root` dentro de `assets/css/site.css`.

## Notas técnicas

- Sin frameworks, sin build y sin dependencias de JavaScript.
- Fuentes locales para que el sitio y el PDF no dependan de Google Fonts.
- CSP en el HTML, enlaces externos con `rel="noopener noreferrer"` y formularios inexistentes (no se reciben datos).
- `prefers-reduced-motion` respetado.
- Diseño probado de 320 px a 1920 px.
- Botón flotante de WhatsApp en el sitio, el blog y la página 404, enlazado a `573246449204`.
- Texto base ampliado (20 px) y tamaños mínimos más grandes para mejorar la lectura de personas con visibilidad reducida.
- PDF generado con fondos, saltos de página y enlaces visibles en impresión.

## Licencia

Código bajo licencia MIT. Los textos, artículos y capturas se publican para presentación profesional; si quieres reutilizarlos, escribe a `carmgc01@gmail.com`.

---

**Carlos Mario Gutiérrez Castro** · Cofundador de PULSE · Medellín, Colombia  
[carmgc01@gmail.com](mailto:carmgc01@gmail.com) · [+57 324 644 9204](https://wa.me/573246449204) · [PULSE](https://pulse-catalogo.pages.dev/)

Nicolás Quiceno · cofundador · [nqm0715@gmail.com](mailto:nqm0715@gmail.com) · [+57 324 687 3387](https://wa.me/573246873387)
