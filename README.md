# Portafolio

Portafolio web interactivo hecho con **Vite + React + TypeScript**.

## Puesta en marcha

Requiere Node.js 22 (ver `.nvmrc`). Si no lo tienes: `brew install node` o descárgalo de nodejs.org.

```bash
npm install
npm run dev       # servidor local en http://localhost:5173
npm run build     # comprueba tipos y genera dist/
npm run preview   # sirve el build
```

## Agregar o editar un proyecto

Cada proyecto es una carpeta en `src/content/projects/` con un `index.md` y sus imágenes:

```
src/content/projects/
  redesigning-catalog-for-merchants/
    index.md
    cover.png
    flujo-opciones.png
```

1. Copia `src/content/projects/_plantilla` y renómbrala sin el `_` (minúsculas y guiones).
   Las carpetas que empiezan con `_` se ignoran.
2. Completa el encabezado: `title`, `company`, `period`, `category` (product-design, art o
   photography; puedes poner varias separadas por coma), `order` (posición en la grilla), `cover`
   (opcional; sin cover se muestra un candado) y `color` (opcional; fondo de la tarjeta en hex,
   sin él se usa la paleta del diseño).
3. Escribe el contenido. Se muestra en el mismo orden del archivo, de arriba hacia abajo:
   - párrafos de texto separados por una línea en blanco (admiten **negrita**, *cursiva* y enlaces)
   - imágenes, cada una en su propio párrafo: `![descripción](./archivo.png)`, siempre a ancho completo
   - videos, igual que las imágenes: `![descripción](./prototipo.mp4)`. Se reproducen solos, en bucle
     y sin sonido mientras están a la vista. Usa `.mp4` (H.264) de menos de 10 MB
   - lo que esté entre `<!--` y `-->` es una nota y no se publica

### Español e inglés

El sitio tiene un selector **ES / EN** en el menú. La primera vez se muestra en el idioma del
navegador y después recuerda la elección del visitante.

- `index.md` es la versión en **inglés** del proyecto.
- `index.es.md` (opcional, en la misma carpeta) es la versión en **español**: en su encabezado solo
  van `title`, `company` y `period`, y el cuerpo sigue las mismas reglas que `index.md` (con las
  mismas imágenes). Lo que falte —un campo o el cuerpo entero— se muestra en inglés.
- Tu presentación y el texto de About me están en `src/content/profile.ts`, con una versión `en` y
  otra `es`; las pestañas, en `src/content/categories.ts`.
- Los textos de la interfaz (botones, etiquetas, mensajes) están en `src/i18n/strings.ts`.

Para revisar el orden sin abrir el sitio, usa la vista previa de Markdown de VS Code (`Cmd+Shift+V`).
Con `npm run dev` corriendo, el modal del proyecto se actualiza al guardar.

`plugins/projectContent.ts` valida cada archivo al compilar: el build falla si falta un campo, si una
`category` no existe, si `color` no es un hex válido, si una imagen o video no está en la carpeta o si un video es `.mov`, y avisa si un
archivo de la carpeta no se usa, si no tiene descripción o si un video pesa más de 10 MB.

## Arquitectura

```
src/
├── main.tsx                 Punto de entrada: monta el router y los estilos globales
├── app/                     Router y layout raíz
├── pages/                   HomePage
├── sections/                Home (presentación, pestañas y grilla), AboutMe, ProjectModal
├── components/
│   └── modal/               Comportamiento común de los modales
├── content/                 TUS DATOS: perfil (profile.ts), categorías (categories.ts) y proyectos (projects/)
├── i18n/                    Idioma (español/inglés): selector, textos de la interfaz (strings.ts)
├── assets/figma/            Assets exportados desde Figma
└── styles/                  tokens.css (colores, fuentes) y global.css
plugins/                     Plugin de Vite que convierte los index.md de proyectos
```

- **El contenido vive en `content/`, no en los componentes.**
- **Estilos con CSS Modules** (`Componente.module.css` junto a su componente); los colores salen de
  las variables de `styles/tokens.css`.
- Importa con el alias `@/` (`@/content/profile`) en lugar de rutas relativas largas.
- Las animaciones y el arrastre usan [Motion](https://motion.dev) (`motion/react`).

## Despliegue

Es una SPA con `BrowserRouter`: el hosting debe redirigir todas las rutas a `index.html`.

- **Vercel / Netlify:** detectan Vite automáticamente. En Netlify añade `public/_redirects` con
  `/*  /index.html  200`.
- **GitHub Pages:** usa `createHashRouter` en `src/app/router.tsx` o un `404.html` que redirija.
