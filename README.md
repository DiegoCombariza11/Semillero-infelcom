# Portal Semillero VR/XR — Backend

API del Portal del Semillero de Realidad Virtual y Realidad Extendida (UPTC/INFELCOM).
Implementa el SRS `.idea/SRS_Portal_Semillero_VR-XR.md` (SRS-SVRXR-001 v1.1) según el
plan de ejecución en `PLAN_MVP_BACKEND.md`.

## Stack

ASP.NET Core Web API (.NET 10) + EF Core + PostgreSQL, JWT Bearer, Swagger.

## Requisitos

- .NET SDK 10 (`dotnet --list-sdks`)
- Docker Desktop
- `dotnet-ef` como herramienta global: `dotnet tool install -g dotnet-ef`

## Levantar en local

```bash
docker compose up -d postgres
cd src/Semillero.Api
dotnet run
```

Swagger: https://localhost:7282/swagger (o el puerto que imprima la consola).
Health check: `GET /api/v1/health`.

La configuración de `Development` (cadena de conexión, clave JWT de prueba) ya está en
`appsettings.Development.json` — no es un secreto real, solo sirve para levantar en local.
Para otros entornos, copia `.env.example` a `.env` y ajusta los valores.

## Estructura

Ver `PLAN_MVP_BACKEND.md` sección 1 para el detalle de la arquitectura (un solo proyecto,
carpetas por módulo, reglas de negocio puras en `Domain/Rules`).

## Estado

Fase 0 (andamiaje) completada. Ver `PLAN_MVP_BACKEND.md` para las fases siguientes.
