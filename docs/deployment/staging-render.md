# Staging en Render

## Servicios

Crear estos tres servicios para el único entorno administrado en Render:

1. PostgreSQL administrado de Render para staging.
2. Web Service para la API, usando Docker.
3. Static Site para `frontend/mockups`.

### Dev / staging

- Nombre API: `Semillero-infelcom-Dev`
- Rama: `dev`
- Base recomendada: `Semillero-infelcom-Dev-db`
- Frontend: `Semillero-infelcom-Dev-web`
- Hook: `RENDER_STAGING_HOOK`

Producción no se administrará ni desplegará en Render en este proyecto.

## API

- Dockerfile: `src/Semillero.Api/Dockerfile`
- Contexto de build: raíz del repositorio
- Rama: `dev`

Variables de entorno requeridas:

```text
ASPNETCORE_ENVIRONMENT=Production
Database__Provider=Postgres
ConnectionStrings__Default=<connection string de PostgreSQL de Render>
Jwt__Key=<secreto largo y aleatorio>
Jwt__Issuer=semillero-vrxr
Cors__AllowedOrigins__0=<URL pública del Static Site>
```

La API aplica las migraciones EF Core al arrancar. La migración inicial está en
`src/Semillero.Api/Data/Migrations`.

## Frontend

- Root directory: `frontend/mockups`
- Build command: `npm ci && npm run build`
- Publish directory: `dist`
- Rama: `dev`
- No necesita Docker: Render puede desplegarlo como Static Site.

Variable de build:

```text
VITE_API_BASE_URL=<URL pública de la API>/api/v1
```

## Deploy Hook

Crear un Deploy Hook de Render para el servicio de staging y guardarlo en GitHub como:

```text
RENDER_STAGING_HOOK
```

El workflow `.github/workflows/staging.yml` ejecuta validaciones de .NET y Vite en cada
push a `dev`, y después llama al hook de staging.

Un Deploy Hook controla un solo servicio. Si la API y el Static Site son servicios
separados, configura auto-deploy en el Static Site o crea un segundo hook para ese
servicio. El frontend no necesita empaquetarse en Docker.

El nombre antiguo `RENDER_STAGGIN_HOOK` se acepta temporalmente en staging, pero debe
migrarse a `RENDER_STAGING_HOOK`.

Configura en Render el rewrite SPA:

```text
/*  ->  /index.html
```

Esto permite acceder directamente a `/login`, `/admin` y `/proyecto`.

## Variables de Dev en Render

Configura en `Semillero-infelcom-Dev`:

```text
ASPNETCORE_ENVIRONMENT=Production
Database__Provider=Postgres
ConnectionStrings__Default=<cadena de PostgreSQL de Dev>
Jwt__Key=<secreto de Dev>
Jwt__Issuer=semillero-vrxr
Cors__AllowedOrigins__0=<URL pública de Semillero-infelcom-Dev-web>
```

Configura en `Semillero-infelcom-Dev-web`:

```text
VITE_API_BASE_URL=https://semillero-infelcom-dev.onrender.com/api/v1
```

## PostgreSQL local

```powershell
docker compose up -d postgres
$env:Database__Provider = "Postgres"
$env:ConnectionStrings__Default = "Host=localhost;Port=5432;Database=semillero;Username=semillero;Password=semillero_dev"
dotnet run --project .\src\Semillero.Api
```

Compose ya no monta `database/init/001_schema.sql`: el esquema operativo es el generado
por las migraciones EF Core.