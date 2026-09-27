## Base de datos

El backend usa EF Core como fuente de verdad del esquema PostgreSQL. Las migraciones
versionadas viven en `src/Semillero.Api/Data/Migrations` y se aplican automáticamente
cuando la API arranca con `Database__Provider=Postgres`.

El archivo histórico `database/init/001_schema.sql` se conserva como referencia, pero
ya no se monta en Docker Compose porque no representa todas las entidades del backend.

Para crear una migración nueva:

```powershell
dotnet ef migrations add NombreCambio `
	--project .\src\Semillero.Api `
	--startup-project .\src\Semillero.Api `
	--context Semillero.Api.Data.AppDbContext
```
