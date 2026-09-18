# Plan de ejecución — MVP Backend · Portal Semillero VR/XR

Fuente: `SRS_Portal_Semillero_VR-XR.md` (SRS-SVRXR-001 v1.1). Objetivo: backend funcional, demostrable hoy por Postman, listo para conectar con el front Angular.

> **Actualización:** por decisión del usuario, la base de datos se dejó **provisional
> (EF Core InMemory)** para no complicar la demo de hoy con Docker/PostgreSQL. El
> `docker-compose.yml` y el `AppDbContext` ya están listos para pasar a PostgreSQL con
> un solo cambio de configuración (`Database:Provider=Postgres`) cuando se necesite
> persistencia real — ver `GUIA_POSTMAN.md` sección 9. Los tests xUnit de la Fase 4
> quedaron pendientes (no se pidieron para esta entrega); toda la validación de este
> MVP se hizo probando cada escenario en vivo contra la API — ver `GUIA_POSTMAN.md`
> sección 8.

---

## 0. Decisiones de alcance (léelas antes de empezar)

| Tema | Decisión MVP | Por qué | Cuándo subir |
|---|---|---|---|
| Stack | ASP.NET Core Web API (.NET LTS instalado) + EF Core + PostgreSQL en Docker | Fijado por RG-04 / Tabla 5 | — |
| Estructura | **Un solo proyecto** `Semillero.Api` con carpetas por módulo. Sin Clean Architecture, sin capas Domain/Application/Infra separadas | Equipo pequeño, relevo entre semilleristas; 1 proyecto se entiende en 10 min | Cuando haya un segundo consumidor de la lógica (worker, CLI) |
| Autenticación | **RF-002 (correo + contraseña)** con JWT Bearer. RF-001 (OIDC) queda como *provider* enchufable | PA-01 sigue abierta (no se sabe el IdP); el SRS ya define RF-002 como contingencia. OIDC no se puede demostrar en Postman sin IdP | Cuando TIC UPTC responda PA-01 |
| Transporte del token | `Authorization: Bearer` para la demo. Cookie HttpOnly (RNF-06) se activa como opción al fusionar con Angular | Postman y Swagger funcionan out-of-the-box con Bearer | Fase de fusión con front |
| Confirmación por correo / recuperación / bloqueo (RF-002 parte 2, RF-007, RF-009) | Fuera | Requiere SMTP (S-04) que hoy no existe | v1.1 |
| Anti-spam Turnstile (RF-046) | Verificación detrás de flag `AntiSpam:Enabled=false`. Rate limit **sí** (built-in `RateLimiter`) | Sin clave de Turnstile no se puede demostrar; el rate limit sí (CA-08 escenario 2) | Cuando haya site key |
| Galería de imágenes (RF-024) | Fase opcional al final. Solo subida + validación magic bytes + UUID. Sin WebP/srcset (RNF-11) | Es MUST, pero no bloquea demostrar reglas de negocio; conversión de imágenes es trabajo de v1.1 | Después de la demo |
| Verificación GitHub por API (RF-015) | Fuera (SHOULD). Solo validación sintáctica RN-03 (RF-014, MUST) | Depende de red externa en demo | v1.1 |
| M7 (SEO, OG, sitemap) | Fuera | Es responsabilidad del front/SSR | Fase front |
| Pruebas automatizadas (RNF-23 ≥70 %) | **1 proyecto xUnit con tests solo de reglas RN-01..RN-12 y transiciones de estado**, en memoria (sin BD) | Es lo que rompe si alguien toca la lógica; el resto lo cubre la colección Postman | Ampliar en v1.1 |

Todo lo demás con prioridad **MUST** en las Tablas 8–14 entra en este plan.

---

## 1. Arquitectura del backend

```
Semillero.Api/
├── Program.cs                 # DI, auth, CORS, RateLimiter, ProblemDetails, Swagger
├── appsettings.json           # solo valores no secretos; secretos por env (RNF-09)
├── Domain/
│   ├── Entities/              # 1 archivo por entidad de Tabla 24
│   ├── Enums.cs               # EstadoMiembro, EstadoEditorial, EstadoDesarrollo, EstadoPostulacion, Visibilidad, Rol
│   └── Rules/                 # RN puras (sin EF): GithubUrl, DominioUptc, TransicionesProyecto, FichaTecnica
├── Data/
│   ├── AppDbContext.cs        # filtros globales soft-delete, índices únicos de slug/correo
│   ├── Migrations/
│   └── Seed.cs                # catálogos + coordinador + dataset CA-03
├── Common/
│   ├── Auth/                  # JwtService, RefreshTokenStore, políticas RBAC
│   ├── Audit/                 # AuditService (solo INSERT)
│   ├── Errors/                # ProblemDetails + DomainException → 400/403/404/409
│   └── Paging.cs              # PagedResult<T> { items, total, page, pageSize }
└── Modules/
    ├── Auth/                  # M1
    ├── Catalogos/             # M6 (RF-054)
    ├── Miembros/              # M3
    ├── Proyectos/             # M2 + moderación (RF-053)
    ├── Postulaciones/         # M4
    ├── Noticias/              # M4
    ├── Guias/                 # M5
    ├── Auditoria/             # M6 (RF-056)
    └── Configuracion/         # RF-057
Semillero.Tests/               # xUnit, solo Domain/Rules y transiciones
docker-compose.yml             # postgres + api (RNF-24)
postman/                       # colección + environment
```

Cada módulo = `XController.cs` + `XDtos.cs` + `XService.cs`. Nada más. Validación con DataAnnotations (`[MaxLength(120)]`, `[Required]`) + reglas de negocio en `Domain/Rules`. Sin FluentValidation, sin MediatR, sin AutoMapper, sin repositorios genéricos.

### Contrato API (lo que el front va a consumir)

- Prefijo `/api/v1`. JSON camelCase, enums serializados **como string** (`"PUBLICADO"`, no `2`).
- Errores siempre `application/problem+json` (RFC 7807). Validación: `errors: { "urlGithub": ["La URL debe tener el formato https://github.com/{owner}/{repo}"] }` — los mensajes literales de los CA van aquí.
- Listados públicos: `PagedResult<T>` + filtros por query string (RF-028 se cumple gratis).
- Recursos públicos por `slug`, administrativos por `id`.
- OpenAPI en `/swagger/v1/swagger.json` → el front genera cliente con `ng-openapi-gen`.
- CORS: `http://localhost:4200` en dev, configurable por env.

### Modelo RBAC (RF-004, RNF-03)

| Política | Quién | Uso |
|---|---|---|
| `Autenticado` | cualquier Usuario con Miembro ACTIVO | perfil propio, crear proyecto, guías internas |
| `Coordinador` | rol `DocenteCoordinador` | miembros, catálogos, moderación, postulaciones, auditoría, noticias, config |
| *Recurso* (en servicio, no en atributo) | líder o colaborador del proyecto | editar proyecto (RF-012); solo líder/coord envía a revisión, archiva (Tabla 4) |

Rol `AdminTecnico` se modela en el enum pero no tiene endpoints propios en MVP (Tabla 4: sin funciones editoriales).

---

## 2. Fases de ejecución

Tiempos estimados para una persona. **Línea de corte para la demo de hoy: final de Fase 5.** Fases 6–7 solo si sobra tiempo.

### Fase 0 — Andamiaje (≈45 min)

1. `docker-compose.yml`: servicio `postgres:16` con volumen, puerto 5432, credenciales por env.
2. `dotnet new webapi` → `Semillero.Api`. Paquetes: `Npgsql.EntityFrameworkCore.PostgreSQL`, `Microsoft.EntityFrameworkCore.Design`, `Microsoft.AspNetCore.Authentication.JwtBearer`, `Swashbuckle.AspNetCore`, `BCrypt.Net-Next`. Nada más.
3. `Program.cs`: ProblemDetails, CORS, JWT Bearer, RateLimiter (policy `auth` 10/min/IP, policy `public-form` 5/10min/IP), Swagger con botón *Authorize*, enums como string.
4. `GET /api/v1/health` → `{ status, db: ok }`.
5. `.gitignore`, `.env.example`, `README.md` con los 3 comandos para levantar.

**Checkpoint:** `docker compose up -d postgres && dotnet run` → Swagger abre, `/health` responde.

### Fase 1 — Dominio, BD y seed (≈1 h 30)

1. Entidades de Tabla 24, una a una. Campos privados de Miembro (`telefono`, `correoPersonal`) existen en la entidad; nunca en DTOs públicos.
2. `AppDbContext`: `HasQueryFilter(e => e.EliminadoEn == null)` en Miembro y Proyecto (RN-04); índices únicos en `correoInstitucional` y en cada `slug`; `ProyectoMiembro` con PK compuesta y sin cascade delete.
3. `RegistroAuditoria`: solo `DbSet` + una migración que ejecuta `REVOKE UPDATE, DELETE ON registro_auditoria FROM <rol_app>` — cumple CA-10 ("no puede modificarse mediante la aplicación") con una línea de SQL, no con código.
4. Migración inicial `dotnet ef migrations add Inicial` (RNF-26).
5. `Seed.cs` (idempotente, corre al arrancar en Development):
   - Catálogos: TipoRealidad (VR, AR, MR, WebXR), Motor (Unity, Unreal, Godot, Three.js), Dispositivo (Meta Quest 3, Android ARCore, HTC Vive, WebXR navegador), RolTecnico (6 de RF-022), AreaTematica (5 de RF-025), ProgramaAcademico (3).
   - Miembros: `coordinador@uptc.edu.co` (ACTIVO, rol Coordinador), `ana.gomez@uptc.edu.co` (ACTIVO), `egresado@uptc.edu.co` (EGRESADO). Contraseña seed `Semillero2026!`.
   - **Proyectos exactamente los de CA-03**: Museo VR (Unity, Quest 3, PUBLICADO, Ana = Modeladora 3D), Anatomía AR (Unity, ARCore, PUBLICADO), Ciudad XR (Unreal, Quest 3, PUBLICADO) + 1 en BORRADOR sin dispositivo (para CA-06).
   - `ConfiguracionSemillero` con 4 claves.

**Checkpoint:** `dotnet ef database update` limpio; `SELECT count(*)` en cada tabla.

### Fase 2 — M1 Autenticación (≈1 h 30)

| Endpoint | Regla | CA |
|---|---|---|
| `POST /auth/login { correo, password }` | 1) RN-01: termina en `@uptc.edu.co` (case-insensitive) → si no, 400 con mensaje literal de CA-01. 2) RN-02: buscar Usuario cuyo Miembro esté ACTIVO; si no existe, o está EGRESADO/INACTIVO, o contraseña mal → **misma respuesta 401** "Tu cuenta no está habilitada…" + auditoría `LOGIN_FALLIDO`. 3) BCrypt cost 12 (RNF-02). 4) Emitir JWT 15 min con claims `sub`, `miembroId`, `roles` + refresh token opaco 12 h guardado en tabla `RefreshToken` (RF-006, RNF-06) | CA-01 |
| `POST /auth/refresh` | rota refresh token; rechaza si revocado o Miembro ya no ACTIVO | — |
| `POST /auth/logout` | revoca refresh token (RF-005) | — |
| `GET /auth/me` | miembro + roles (el front lo usa para pintar menú) | — |

- Rate limit policy `auth` en los 3 POST (RNF-07).
- Interfaz `IIdentityProvider` con una sola implementación (`PasswordProvider`). Es la única abstracción "para después" y se justifica: RF-001 es MUST y depende de PA-01. *ponytail: OIDC pendiente de PA-01.*

**Checkpoint Postman:** login gmail → 400; login egresado → 401 + fila en auditoría; login coordinador → token; `/me` con Bearer.

### Fase 3 — Catálogos maestros y Miembros (≈1 h 30)

**Catálogos (RF-054, RF-018, RNF-22)** — un controlador genérico por tipo, 6 rutas: `/catalogos/{tipo}` con `tipo ∈ tipos-realidad | motores | dispositivos | roles-tecnicos | areas | programas`.
- `GET` público (solo activos; `?incluirInactivos=true` para Coordinador).
- `POST`, `PUT`, `PATCH /{id}/desactivar` → Coordinador. Desactivar un valor **en uso** por algún proyecto → 409. Sin `DELETE`. Auditoría en los tres.

**Miembros (M3)**
| Endpoint | Regla |
|---|---|
| `GET /miembros?tipo=&programa=&q=` público | DTO público: nombre, tipo vinculación, programa, bio, foto, enlaces, correo institucional **solo si `mostrarCorreo`** (RN-06, CA-07). Agrupable por `tipoVinculacion` en el front |
| `GET /miembros/{slug}` público | + `historialProyectos[]` con rol, **incluye ARCHIVADOS** (RF-036, CA-04) |
| `GET /me/perfil` · `PUT /me/perfil` | Autenticado. El DTO de PUT **no tiene** estado, tipoVinculación ni correoInstitucional (RF-035) |
| `POST /admin/miembros` · `PUT /admin/miembros/{id}` | Coordinador. Crear miembro puede crear Usuario opcionalmente (`{ crearCuenta: true, password }`) (RN-10) |
| `PATCH /admin/miembros/{id}/estado { estado, motivo }` | Coordinador. Transición del §8.2. Efectos en la misma transacción: (a) auditoría con `antes/despues` (CA-10), (b) si sale de ACTIVO → revocar todos sus refresh tokens (RF-008), (c) proyectos que lidera quedan `soloLectura=true` (RN-09). **Nada se borra** (RN-04) |
| `DELETE /admin/miembros/{id}` | Soft delete (`EliminadoEn`). Coordinador |

**Checkpoint Postman:** CA-04 completo (Ana → EGRESADO; ficha Museo VR la sigue mostrando; login de Ana falla; su refresh token ya no sirve). CA-07 (perfil de Ana sin teléfono). CA-10 (fila de auditoría con ACTIVO→EGRESADO).

### Fase 4 — M2 Proyectos + moderación (≈2 h 30)

Es el corazón del MVP. Orden de implementación:

1. **Reglas puras en `Domain/Rules`** (testeables sin BD):
   - `GithubUrl.EsValida(url)`: regex `^https://github\.com/[\w.-]+/[\w.-]+$`, sin `.git`, sin rutas extra (RN-03). Mensaje literal de CA-02.
   - `FichaTecnica.Validar(proyecto)`: ≥1 tipo, ≥1 motor, ≥1 dispositivo (RN-05). Mensaje literal de CA-06.
   - `TransicionEditorial.Aplicar(estadoActual, accion, rolActor)`: tabla de transiciones del §8.3; devuelve nuevo estado o lanza `DomainException`.
   - `Slug.Generar(titulo)` + sufijo `-2`, `-3` si colisiona (RN-07).
2. **CRUD**
   - `POST /proyectos` (Autenticado): el creador queda como líder (RN-09, debe ser ACTIVO — lo es por estar logueado). Estado `BORRADOR`. Valida RF-011 (120/300 chars) y RF-014 en cada guardado.
   - `PUT /proyectos/{id}`: líder, colaborador o Coordinador (RF-012). Guarda `modificadoPor/modificadoEn`. Si cambia `urlGithub` o ficha técnica en un PUBLICADO → auditoría (§8.3). Si `soloLectura` (líder no activo) → 409 salvo Coordinador.
   - `PUT /proyectos/{id}/equipo [{ miembroId, rolTecnicoId }]`: líder/Coord. Reemplaza el equipo **cerrando** (`fechaHasta`) filas que ya no están, nunca borrando (RN-04).
   - `PUT /proyectos/{id}/lider { miembroId }`: Coord (o líder actual). Nuevo líder debe estar ACTIVO; limpia `soloLectura`.
3. **Transiciones** (una ruta por acción, todas `POST /proyectos/{id}/…`):
   - `enviar-revision`: líder/Coord. Ejecuta `FichaTecnica.Validar` → CA-06.
   - `aprobar` · `rechazar { comentario obligatorio }`: solo Coordinador (RF-026). Rechazar → vuelve a BORRADOR con `comentarioRechazo`.
   - `archivar` · `desarchivar`: líder/Coord (RF-013).
   - Todas auditan.
4. **Lecturas**
   - `GET /proyectos?tipo=&motor=&dispositivo=&estadoDesarrollo=&area=&miembro=&q=&page=` público. Solo `PUBLICADO`. Filtros **AND** por slug de catálogo; `q` busca en título y resumen con `ILIKE` (RF-027). → CA-03.
   - `GET /proyectos/{slug}` público: PUBLICADO o ARCHIVADO (con `archivado: true`, RF-013). Incluye equipo con roles, ficha, `urlGithub` (el front pinta el botón de CA-02).
   - `GET /me/proyectos?estado=` (Autenticado): los que lidera o colabora, todos los estados.
   - `GET /admin/moderacion/proyectos` (Coord): bandeja `EN_REVISION` con ficha completa (RF-053).
   - `GET /admin/proyectos/{id}` (Coord/líder/colab): cualquier estado.
5. **Tests xUnit** de las 4 reglas del punto 1 (≈20 tests, 15 min). Es el único test obligatorio del MVP.

**Checkpoint Postman:** CA-05 completo de punta a punta (crear → ficha → equipo → GitHub → enviar → aprobar → aparece en `GET /proyectos`). CA-02 (gitlab → 400 con mensaje). CA-03 (Quest 3 + Unity → solo Museo VR). CA-06.

### Fase 5 — Auditoría, Postulaciones, Noticias, Guías, Config (≈2 h)

**Auditoría (RF-055, RF-056)** — `AuditService.Registrar(accion, entidad, id, antes, despues)` llamado desde los servicios; `usuarioId` e `ip` salen del `HttpContext`. `antes/despues` como `jsonb`. Nunca guarda password ni tokens (RNF-20).
- `GET /admin/auditoria?desde=&hasta=&usuarioId=&accion=&entidad=&page=` (Coord).
- `GET /admin/auditoria/export.csv` mismos filtros → `text/csv`.

**Postulaciones (RF-044, RF-045, RF-046)**
- `POST /postulaciones` público, policy `public-form` (5 por IP / 10 min → 429, CA-08). Valida RN-01 en el correo, `aceptaPolitica == true` obligatorio (RN-12). Si `AntiSpam:Enabled` verifica token Turnstile; si no, salta. Estado `RECIBIDA`. Sin correo (RF-047 es SHOULD).
- `GET /admin/postulaciones?estado=` · `PATCH /admin/postulaciones/{id}/estado { estado, motivo? }` (Coord). §8.4.
- `POST /admin/postulaciones/{id}/aceptar` → crea Miembro ACTIVO con los datos del formulario, enlaza `miembroCreadoId`, estado ACEPTADA, auditoría. Una transacción.
- `GET /convocatorias/activa` público (RF-043, mínimo: devuelve la abierta o 204). CRUD de convocatorias para Coord: 3 endpoints.

**Noticias (RF-040)** — `GET /noticias?page=` público (solo publicadas, desc por `publicadaEn`), `GET /noticias/{slug}`, `POST/PUT /admin/noticias`, `POST /admin/noticias/{id}/publicar` · `despublicar`. Autor = usuario actual. PA-03 abierta → asumo que solo Coordinador crea/publica noticias en MVP.

**Guías (RF-048–RF-050)**
- `GET /guias?categoria=` público → solo `PUBLICA`. `GET /guias/{slug}`: si `INTERNA` y anónimo → **403** (CA-11). Devuelve versión, fechaRevisión, responsable, enlacesOficiales.
- `POST/PUT /admin/guias` (Coord). Cada `PUT` inserta fila en `VersionGuia` con el contenido anterior e incrementa `version`. `GET /admin/guias/{id}/versiones`.
- Adjuntos (RF-051) fuera: SHOULD.

**Configuración (RF-057)** — `GET /configuracion` público (nombre, descripción, redes, contacto, política de datos) · `PUT /admin/configuracion` (Coord). Tabla clave-valor.

**Checkpoint Postman:** CA-08 (6.º envío → 429; sin `aceptaPolitica` → 400), CA-10 (consulta y CSV), CA-11 (guía interna anónimo → 403; con token → 200 con metadatos).

### Fase 6 — Multimedia (opcional, ≈1 h)

- `POST /proyectos/{id}/multimedia` multipart: `altText` obligatorio (RF-024); tamaño ≤ 5 MB; **leer magic bytes** (JPEG `FF D8 FF`, PNG `89 50 4E 47`, WebP `RIFF….WEBP`) — no confiar en extensión ni `Content-Type` (RNF-05, CA-09); renombrar a `{uuid}.{ext}`; guardar en `STORAGE_PATH` (env) fuera de `wwwroot`; fila en `Multimedia` solo si el archivo se escribió (RI-05).
- `PUT /proyectos/{id}/multimedia/orden`, `PATCH …/{mediaId}/portada`, `DELETE …/{mediaId}`.
- `GET /media/{uuid}` con `StaticFiles` apuntando a `STORAGE_PATH`, solo lectura.
- *ponytail: sin WebP/srcset (RNF-11); añadir `ImageSharp` en v1.1.*

### Fase 7 — Empaquetado y demo (≈1 h)

1. **Colección Postman** `postman/Semillero.postman_collection.json` + `local.postman_environment.json` (`baseUrl`, `token`, `refreshToken`, `proyectoId`). Cada carpeta = un CA, en orden de guion (sección 3). Script de tests en *Login* que guarda `token` en el environment; el resto usa `{{token}}`.
2. `docker-compose.yml` completo: `postgres` + `api` (Dockerfile multi-stage). `docker compose up` levanta todo (RNF-24). El front se añade como tercer servicio después.
3. `README.md`: requisitos, `.env`, 3 comandos, credenciales seed, link a Swagger, cómo regenerar el cliente Angular desde `swagger.json`.
4. Repo Git: `main` + `develop`, primer commit en `develop` (RNF-31).

---

## 3. Guion de la demo (Postman, ≈15 min)

| # | Carpeta Postman | Request(s) | Demuestra |
|---|---|---|---|
| 1 | Salud | `GET /health` | API + BD arriba |
| 2 | CA-01 Acceso | login `persona@gmail.com` → 400 literal · login `egresado@uptc.edu.co` → 401 literal · `GET /admin/auditoria` muestra `LOGIN_FALLIDO` · login coordinador → 200 | RN-01, RN-02, RF-003, RF-055 |
| 3 | RBAC | `GET /admin/miembros` sin token → 401 · con token de Ana (no coord) → 403 | RF-004, RNF-03 |
| 4 | CA-03 Catálogo | `GET /proyectos?dispositivo=meta-quest-3&motor=unity` → solo Museo VR | RF-027 |
| 5 | CA-02 GitHub | `PUT /proyectos/{id}` con gitlab → 400 con mensaje literal | RN-03, RF-014 |
| 6 | CA-06 Ficha | `POST /proyectos/{borrador}/enviar-revision` → 400 "Debe seleccionar al menos un dispositivo objetivo" | RN-05 |
| 7 | CA-05 Publicación | como Ana: `POST /proyectos` → `PUT` ficha → `PUT /equipo` → `enviar-revision` → como coord: `GET /admin/moderacion/proyectos` → `aprobar` → `GET /proyectos/{slug}` público 200 | RF-011, 017, 022, 026, 053 |
| 8 | Rechazo | mismo flujo, `rechazar` sin comentario → 400; con comentario → vuelve a BORRADOR | RF-026 |
| 9 | CA-04 Egreso | `PATCH /admin/miembros/{ana}/estado EGRESADO` → `GET /proyectos/museo-vr` sigue con Ana · `GET /miembros/ana-gomez` en historial · `POST /auth/refresh` con su token → 401 | RN-04, RN-09, RF-008 |
| 10 | CA-10 Auditoría | `GET /admin/auditoria?entidad=Miembro` muestra ACTIVO→EGRESADO con ip y usuario · `export.csv` | RF-056, RNF-20 |
| 11 | CA-07 Privacidad | `GET /miembros/ana-gomez` sin teléfono ni correo; `PUT /me/perfil mostrarCorreo=true` → ahora sí aparece | RN-06 |
| 12 | RF-054 Catálogos | `PATCH /catalogos/motores/{unity}/desactivar` → 409 "en uso" | RNF-22 |
| 13 | CA-08 Postulación | `POST /postulaciones` sin `aceptaPolitica` → 400 · 5 envíos OK · 6.º → 429 · coord `aceptar` → nuevo miembro ACTIVO | RN-12, RF-045, RF-046 |
| 14 | CA-11 Guías | `GET /guias/checklist-dnda` anónimo → 403 · con token → 200 con versión/responsable | RF-049, RF-050 |
| 15 | Contrato | abrir `/swagger` → mostrar OpenAPI + ProblemDetails | RNF-25 |

---

## 4. Preparación para la fusión con el front

Ya cubierto por el diseño, no requiere trabajo extra:

- **Contrato estable**: OpenAPI 3 desde el día 1; el front genera el cliente TypeScript, no escribe interfaces a mano.
- **Errores uniformes**: ProblemDetails con `errors` por campo → un solo interceptor en Angular pinta validación inline (RNF-18).
- **Catálogos por API** (RNF-22): el front no cablea ninguna lista de dominio.
- **Enums como string** y **slugs en rutas públicas**: coinciden con la arquitectura de información del §9 (`/proyectos/{slug}`, `/integrantes/{slug}`).
- **Filtros por query string**: el front solo refleja `ActivatedRoute.queryParams` → RF-028 gratis.
- **CORS y `docker compose`** listos para añadir el servicio `web` (nginx + build Angular).

Trabajo que **sí** queda para la fase de fusión (documentarlo en el README, no hacerlo hoy):

1. Cambiar entrega del token a cookie `HttpOnly; Secure; SameSite=Lax` + endpoint antiforgery (RNF-06). Es un cambio en `JwtService` + 1 middleware; los endpoints no cambian.
2. Implementar `OidcProvider : IIdentityProvider` cuando PA-01 se resuelva.
3. Cabeceras de seguridad CSP/HSTS (RNF-01, RNF-08) en el reverse proxy del compose, no en la API.
4. Servicio de correo (RI-03) → habilita RF-002 completo, RF-007, RF-047.
5. Conversión WebP/srcset (RNF-11).

---

## 5. Riesgos de hoy

| Riesgo | Mitigación |
|---|---|
| No hay `dotnet` en WSL; el proyecto está en Windows (Rider) | Trabajar desde Windows/Rider; Docker Desktop ya está. Verificar `dotnet --list-sdks` antes de la Fase 0 |
| Se acaba el tiempo | Corte duro tras Fase 4 + auditoría: ya demuestra CA-01..CA-06, CA-10. Postulaciones/Guías/Noticias son 3 CRUD sencillos que se pueden mostrar en Swagger en vez de Postman |
| Migraciones EF en Windows con rutas de `/mnt/c` lentas | Clonar el repo en el disco de WSL o trabajar solo desde Windows; no mezclar |
| El seed de CA-03 no coincide con el SRS | Copiar literalmente la tabla de CA-03; los slugs de catálogo son los que usa la colección Postman |

---

## 6. Definición de "hecho" para el MVP backend

- [ ] `docker compose up` levanta postgres + api desde cero y el seed corre.
- [ ] Los 15 pasos del guion pasan en Postman con el environment `local`.
- [ ] `dotnet test` verde (reglas RN-01, RN-03, RN-05, RN-07, transiciones §8.2/§8.3/§8.4).
- [ ] `swagger.json` exportado y versionado en `docs/`.
- [ ] README con credenciales seed y comandos.
- [ ] Ningún secreto en el repo (RNF-09): `git grep -i password` solo devuelve el seed de Development.
