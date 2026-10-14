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

## Arquitectura

```
src/
├── main.tsx                 Punto de entrada: monta el router y los estilos globales
├── app/                     Router y layout raíz (header, footer, scroll)
├── pages/                   Una página por ruta: Home, detalle de proyecto, 404
├── sections/                Bloques de la home (Hero, Projects, Playground, Contact)
├── components/
│   ├── layout/              Header, Footer
│   └── ui/                  Piezas reutilizables y sin lógica de negocio (Section…)
├── features/
│   └── playground/          Sistema de widgets interactivos (ver abajo)
├── content/                 TUS DATOS: perfil y proyectos, tipados
└── styles/                  tokens.css (colores, espacios, tema claro/oscuro) y global.css
```

Reglas que mantienen el proyecto ordenado:

- **El contenido vive en `content/`, no en los componentes.** Para editar textos o añadir un proyecto
  solo tocas `profile.ts` / `projects.ts`.
- **Dependencias en una sola dirección:** `pages → sections → features / components → content`.
  Un componente de `ui/` nunca importa de `sections/`.
- **Estilos con CSS Modules** (`Componente.module.css` junto a su componente) y todos los colores
  salen de las variables de `styles/tokens.css`.
- Importa con el alias `@/` (`@/content/profile`) en lugar de rutas relativas largas.

### Rutas

| Ruta               | Página        |
| ------------------ | ------------- |
| `/`                | Home          |
| `/proyectos/:slug` | Detalle       |
| `*`                | 404           |

### Playground: widgets interactivos

Cada widget es una carpeta en `features/playground/widgets/` con tres archivos:

- `schema.ts`: los parámetros ajustables (`range`, `toggle`, `color`, `select`)
- `Componente.tsx`: recibe `params` ya tipados según el esquema y dibuja la interacción
- `index.ts`: lo empaqueta con `defineWidget({ id, title, description, schema, Component })`

`WidgetStage` guarda el estado de los parámetros y `ControlPanel` **genera los controles
automáticamente** a partir del esquema, así que un widget nuevo no necesita escribir UI de controles.

**Añadir un widget:**

1. Copia la carpeta `widgets/DotField` y renómbrala.
2. Cambia el esquema y el componente.
3. Regístralo en `features/playground/registry.ts`.

Las interacciones de arrastre y las animaciones usan [Motion](https://motion.dev) (`motion/react`).

## Despliegue

Es una SPA con `BrowserRouter`: el hosting debe redirigir todas las rutas a `index.html`.

- **Vercel / Netlify:** detectan Vite automáticamente. En Netlify añade `public/_redirects` con
  `/*  /index.html  200`.
- **GitHub Pages:** usa `createHashRouter` en `src/app/router.tsx` o un `404.html` que redirija.
