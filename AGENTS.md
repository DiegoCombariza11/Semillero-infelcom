# AGENTS.md

## Verificación
- Backend (desde la raíz): `dotnet test Semillero.slnx` — xUnit: reglas de dominio + integración con WebApplicationFactory (InMemory aislada por clase).
- Frontend (`frontend/mockups`): `npm test` (Vitest) y `npm run build` (incluye `tsc`).
- En WSL usar el SDK de Windows: `"/mnt/c/Program Files/dotnet/dotnet.exe"`. Detener la API antes de `dotnet test` (bloquea `Semillero.Api.exe`).

## Ejecutar en local
- API: `cd src/Semillero.Api && dotnet run --launch-profile http` → http://localhost:5009 (Swagger en /swagger). BD InMemory, se resiembra en cada arranque.
- Front: `cd frontend/mockups && npm run dev` → http://localhost:5173.
- Credenciales semilla: `coordinador@uptc.edu.co` / `ana.gomez@uptc.edu.co`, contraseña `Semillero2026!`.

## Convenciones
- Migraciones EF (PostgreSQL): `dotnet ef migrations add <Nombre> --output-dir Data/Migrations -- --Database:Provider=Postgres "--ConnectionStrings:Default=Host=localhost;Database=x;Username=x;Password=x"`.
- No agregar catálogos al inicio de `Seed.cs`: la colección Postman depende de sus IDs.
- Frontend: escapar todo dato del API con `escapeHtml` y pasar URLs por `safeUrl` (`src/utils.ts`).
