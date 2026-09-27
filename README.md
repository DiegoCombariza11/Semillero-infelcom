# Semillero-infelcom

Portal Web Administrable del Semillero de Realidad Virtual y Realidad Extendida (VR/XR) — UPTC/INFELCOM.

## Backend

API del Portal del Semillero de Realidad Virtual y Realidad Extendida (UPTC/INFELCOM).
Implementa el SRS `.idea/SRS_Portal_Semillero_VR-XR.md` (SRS-SVRXR-001 v1.1) según el
plan de ejecución en [docs/backend/plan-mvp.md](docs/backend/plan-mvp.md).

### Stack

ASP.NET Core Web API (.NET 10) + EF Core + JWT Bearer + Swagger.
Base de datos: **EF Core InMemory (provisional)** — no requiere Docker ni PostgreSQL
para probar el MVP. Ver [docs/backend/postman.md](docs/backend/postman.md), sección 9,
para pasar a PostgreSQL.

### Requisitos

- .NET SDK 10 (`dotnet --list-sdks`)

### Levantar en local

```bash
cd src/Semillero.Api
dotnet run
```

La consola imprime la URL (p. ej. `http://localhost:5009`). Cada arranque recrea la
base de datos en memoria y la llena con datos semilla (miembros, proyectos, catálogos,
guías — ver `Data/Seed.cs`).

- Swagger: `http://localhost:5009/swagger`
- Health check: `GET /api/v1/health`

### Probar con Postman

Ver **[docs/backend/postman.md](docs/backend/postman.md)**: guion de demo paso a paso, credenciales semilla, referencia
completa de endpoints y errores. Todos los pasos fueron verificados contra la API real.

### Estructura

Ver [docs/backend/plan-mvp.md](docs/backend/plan-mvp.md), sección 1, para el detalle de la arquitectura (un solo
proyecto, carpetas por módulo, reglas de negocio puras en `Domain/Rules`).

### Estado

MVP funcional: autenticación, RBAC, catálogos maestros, directorio de miembros,
catálogo de proyectos con flujo editorial completo (borrador → revisión → publicado/
rechazado → archivado), postulaciones con anti-spam por rate limit, noticias, guías
con visibilidad pública/interna, y auditoría de operaciones críticas. Ver
[docs/backend/postman.md](docs/backend/postman.md), sección 7, para las limitaciones
conocidas (deliberadas) de esta entrega.

## Frontend

Ver [docs/frontend/README.md](docs/frontend/README.md).

## Base de datos

Ver [docs/database/README.md](docs/database/README.md).

## Documentación general

Ver [docs/README.md](docs/README.md).
