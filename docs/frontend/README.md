# Frontend — Portal del Semillero VR/XR

SPA en TypeScript + Vite (sin framework) en `frontend/mockups`.

## Levantar en local

```bash
cd frontend/mockups
npm ci
npm run dev        # http://localhost:5173 (requiere la API en http://localhost:5009)
npm test           # Vitest (utilidades, mapeo del API, componentes y escape XSS)
npm run build      # tsc + build de producción en dist/
```

La URL del API se configura con `VITE_API_BASE_URL` (ver `.env.example`).

## Rutas

| Ruta | Página |
|---|---|
| `/` | Inicio: semillero, catálogo de proyectos (búsqueda y filtros), equipo, publicaciones, contacto |
| `/proyecto?slug=...` | Detalle: portada, descripción, características, público objetivo, galería con lightbox, manual PDF, ficha técnica |
| `/login` | Acceso con cuenta institucional `@uptc.edu.co` |
| `/admin` | Panel: dashboard, gestión de proyectos (crear, editar, galería, orden, destacado, publicar, archivar, eliminar) y moderación |

## Contenido de los proyectos

Las imágenes y manuales de los proyectos reales están en
`public/assets/proyectos/{slug}/` (extraídos de `docs/proyectos/*.pdf`). Lo que se
sube desde el panel lo guarda la API en `storage/uploads` y se sirve en `/uploads/...`.

Todo el texto que viene del API se escapa con `escapeHtml` y toda URL pasa por
`safeUrl` (solo rutas relativas o http/https) antes de insertarse en el HTML.
