# Guía Postman — MVP Backend Portal Semillero VR/XR

Todos los pasos de esta guía fueron ejecutados y verificados contra el backend real
antes de publicarla (ver sección 8 para el detalle de qué se probó).

## 1. Levantar la API

La base de datos es **provisional: EF Core InMemory** (se recrea vacía y se llena con
datos semilla cada vez que arrancas la API). **No necesitas Docker ni PostgreSQL para
esta demo.** Cuando quieras conectar la base de datos real, ver la sección 9.

```bash
cd src/Semillero.Api
dotnet run
```

Consola imprime algo como `Now listening on: http://localhost:5009` (o el puerto que
asigne `launchSettings.json` — revisa la consola). Swagger disponible en
`http://localhost:5009/swagger` si prefieres explorar ahí primero.

Verifica que está viva:

```
GET http://localhost:5009/api/v1/health
→ 200 { "status": "ok", "db": "ok" }
```

## 2. Configurar Postman

Crea un **Environment** llamado `Semillero Local` con estas variables (déjalas vacías,
se llenan solas con los scripts de la sección 3):

| Variable | Valor inicial |
|---|---|
| `baseUrl` | `http://localhost:5009/api/v1` |
| `tokenCoordinador` | *(vacío)* |
| `tokenAna` | *(vacío)* |

Todas las URLs de esta guía usan `{{baseUrl}}`.

## 3. Credenciales semilla

La API siembra estos datos cada vez que arranca (`Data/Seed.cs`):

| Correo | Password | Estado | Rol |
|---|---|---|---|
| `coordinador@uptc.edu.co` | `Semillero2026!` | ACTIVO | Docente Coordinador |
| `ana.gomez@uptc.edu.co` | `Semillero2026!` | ACTIVO | Semillerista (Modeladora 3D en Museo VR) |
| `egresado@uptc.edu.co` | `Semillero2026!` | EGRESADO | — (para probar CA-01) |

Proyectos reales del semillero (publicados, en este orden del catálogo, con portada,
galería y manual PDF tomados de `docs/proyectos/`): **Mosasaurus VR-UPTC**, **Dinosaur
Island VR**, **SPACEAPP VR-UPTC** y **Analítica de Datos VR-UPTC** (todos VR + Unity +
Meta Quest). Los carga `Data/ProyectosSemillero.cs`, que también corre sobre bases ya
existentes y no duplica nada.

Proyectos de demostración del SRS: **Museo VR** (Unity, Meta Quest 3, área Patrimonio, con Ana en el
equipo), **Anatomía AR** (Unity, Android ARCore, área Salud), **Ciudad XR** (Unreal,
Meta Quest 3, área Industria). Además **Laboratorio Químico AR** en BORRADOR sin
dispositivo objetivo (para CA-06), liderado por Ana.

Guías: `checklist-dnda` (INTERNA) y `licenciamiento-codigo-abierto` (PÚBLICA).

**Tip:** en cada request de login, agrega este script en la pestaña **Tests** para
guardar el token automáticamente:

```javascript
const body = pm.response.json();
pm.environment.set("tokenCoordinador", body.token); // o "tokenAna" según el login
```

Luego, en los requests autenticados, usa en **Authorization → Type: Bearer Token →
Token:** `{{tokenCoordinador}}` (o `{{tokenAna}}`).

## 4. Guion de demo (en orden)

### Paso 1 — Salud

```
GET {{baseUrl}}/health
→ 200 { "status": "ok", "db": "ok" }
```

### Paso 2 — CA-01: acceso restringido a cuentas institucionales

**2a. Correo no institucional (400):**
```
POST {{baseUrl}}/auth/login
Body (JSON): { "correo": "persona@gmail.com", "password": "x" }
→ 400 { "detail": "Solo se permiten cuentas institucionales @uptc.edu.co", ... }
```

**2b. Correo institucional pero no ACTIVO (401), sin revelar la causa exacta:**
```
POST {{baseUrl}}/auth/login
Body: { "correo": "egresado@uptc.edu.co", "password": "Semillero2026!" }
→ 401 { "detail": "Tu cuenta no está habilitada. Contacta al Docente Coordinador del semillero" }
```

**2c. Login válido del Coordinador** (guarda el token en `tokenCoordinador` con el script de la sección 3):
```
POST {{baseUrl}}/auth/login
Body: { "correo": "coordinador@uptc.edu.co", "password": "Semillero2026!" }
→ 200 { "token": "...", "tokenType": "Bearer", "expiraEnMinutos": 60 }
```

**2d. Login válido de Ana** (guarda en `tokenAna`):
```
POST {{baseUrl}}/auth/login
Body: { "correo": "ana.gomez@uptc.edu.co", "password": "Semillero2026!" }
```

### Paso 3 — RBAC (401 vs 403)

```
GET {{baseUrl}}/admin/miembros                                    (sin token) → 401
GET {{baseUrl}}/admin/miembros   Authorization: Bearer {{tokenAna}} → 403 (Ana no es Coordinador)
GET {{baseUrl}}/admin/miembros   Authorization: Bearer {{tokenCoordinador}} → 200
```

### Paso 4 — Catálogos (para armar los filtros)

```
GET {{baseUrl}}/catalogos/motores
GET {{baseUrl}}/catalogos/dispositivos
GET {{baseUrl}}/catalogos/tipos-realidad
GET {{baseUrl}}/catalogos/areas
GET {{baseUrl}}/catalogos/roles-tecnicos
```

Anota los `id` de "Unity" y "Meta Quest 3" (en un seed limpio son `5` y `9`, pero
confírmalo en la respuesta — el orden puede variar).

### Paso 5 — CA-03: filtros combinables (AND)

```
GET {{baseUrl}}/proyectos?motor=5&dispositivo=9
→ 200, items: los 4 proyectos reales del semillero + "Museo VR" (todos Unity + Meta Quest 3).
  Quedan fuera "Anatomía AR" (Unity pero ARCore) y "Ciudad XR" (Quest 3 pero Unreal):
  el AND entre filtros se cumple.
```

### Paso 6 — CA-02: URL de GitHub inválida

Primero crea un proyecto de prueba:

```
POST {{baseUrl}}/proyectos
Authorization: Bearer {{tokenAna}}
Body: { "titulo": "Demo Postman", "resumen": "Prueba", "estadoDesarrollo": "FORMULACION" }
→ 200, anota el "id" de la respuesta (campo publico.id)
```

Intenta guardarle una URL inválida:

```
PUT {{baseUrl}}/proyectos/{id}
Authorization: Bearer {{tokenAna}}
Body: {
  "titulo": "Demo Postman", "resumen": "Prueba", "estadoDesarrollo": "FORMULACION",
  "urlGithub": "https://gitlab.com/equipo/proyecto",
  "tiposRealidadIds": [], "motoresIds": [], "dispositivosIds": []
}
→ 400 { "detail": "La URL debe tener el formato https://github.com/{owner}/{repo}" }
```

### Paso 7 — CA-06: ficha técnica incompleta

```
POST {{baseUrl}}/proyectos/{id}/enviar-revision
Authorization: Bearer {{tokenAna}}
→ 400 { "detail": "Debe seleccionar al menos un dispositivo objetivo" }
```

(También puedes probar esto directo contra el proyecto semilla "Laboratorio Químico AR",
`GET {{baseUrl}}/me/proyectos` con el token de Ana para encontrar su `id`.)

### Paso 8 — CA-05: publicación completa, sin tocar código

Completa la ficha del proyecto de prueba con una URL de GitHub válida y catálogos reales
(usa los `id` que anotaste en el Paso 4):

```
PUT {{baseUrl}}/proyectos/{id}
Authorization: Bearer {{tokenAna}}
Body: {
  "titulo": "Demo Postman", "resumen": "Prueba", "estadoDesarrollo": "FORMULACION",
  "urlGithub": "https://github.com/infelcom/demo-postman",
  "tiposRealidadIds": [1], "motoresIds": [5], "dispositivosIds": [9]
}
→ 204
```

Envía a revisión:
```
POST {{baseUrl}}/proyectos/{id}/enviar-revision
Authorization: Bearer {{tokenAna}}
→ 204
```

El Coordinador revisa la bandeja y aprueba:
```
GET  {{baseUrl}}/admin/moderacion/proyectos          Authorization: Bearer {{tokenCoordinador}} → 200, aparece "Demo Postman"
POST {{baseUrl}}/proyectos/{id}/aprobar              Authorization: Bearer {{tokenCoordinador}} → 204
```

Verifica que ya es público:
```
GET {{baseUrl}}/proyectos/demo-postman
→ 200, sin necesidad de token
```

### Paso 9 — Rechazo con comentario

Repite el paso 8 hasta "enviar a revisión" con otro proyecto, luego:
```
POST {{baseUrl}}/proyectos/{id}/rechazar
Authorization: Bearer {{tokenCoordinador}}
Body: {}                          → 400 "El rechazo requiere un comentario de retroalimentación."
Body: { "comentario": "Falta galería de imágenes." } → 204, el proyecto vuelve a BORRADOR
```

### Paso 10 — CA-04: egreso de un miembro (preserva autoría, revoca sesión)

```
PATCH {{baseUrl}}/admin/miembros/2/estado
Authorization: Bearer {{tokenCoordinador}}
Body: { "estado": "EGRESADO", "motivo": "Finalizó su vínculo académico" }
→ 204
```
(`2` es el id de Ana en un seed limpio; confírmalo con `GET {{baseUrl}}/admin/miembros`.)

Verifica los tres efectos:
```
GET {{baseUrl}}/proyectos/museo-vr
→ Ana sigue apareciendo en "equipo" con su rol "Modelador 3D"

GET {{baseUrl}}/miembros/ana-gomez
→ tipoVinculacion: "EGRESADO", historialProyectos incluye "Museo VR"

GET {{baseUrl}}/auth/me   Authorization: Bearer {{tokenAna}}  (el token que ya tenías)
→ 401 (la sesión quedó invalidada de inmediato, sin esperar a que expire el token)
```

### Paso 11 — CA-10: auditoría

```
GET {{baseUrl}}/admin/auditoria?entidad=Miembro
Authorization: Bearer {{tokenCoordinador}}
→ 200, incluye el registro CAMBIO_ESTADO con valoresAntes/valoresDespues, usuarioId=1, ip

GET {{baseUrl}}/admin/auditoria/export.csv
Authorization: Bearer {{tokenCoordinador}}
→ 200, descarga un CSV
```

### Paso 12 — CA-07: privacidad de contacto

```
GET {{baseUrl}}/miembros/ana-gomez
→ 200, sin "telefono" ni "correoPersonal"; "correoInstitucional": null (mostrarCorreo=false)
```

Actívalo desde su propio perfil (necesitas volver a loguear a Ana, ya que su token
anterior quedó revocado en el Paso 10 — o usa otro miembro ACTIVO para repetir esta prueba):
```
PUT {{baseUrl}}/me/perfil
Authorization: Bearer {{tokenAna}}
Body: { "mostrarCorreo": true, ... resto de campos ... }
→ ahora GET /miembros/ana-gomez sí trae correoInstitucional
```

### Paso 13 — RF-054/RNF-22: catálogo maestro en uso no se puede desactivar

```
PATCH {{baseUrl}}/catalogos/motores/5/desactivar
Authorization: Bearer {{tokenCoordinador}}
→ 409 "El valor está en uso por al menos un proyecto y no puede desactivarse."
```

### Paso 14 — CA-08: formulario público protegido por rate limit

```
POST {{baseUrl}}/postulaciones
Body: {
  "nombres": "Juan Pérez", "codigoEstudiantil": "202312345",
  "correo": "juan.perez@uptc.edu.co", "programaAcademico": "Ingeniería de Sistemas",
  "semestre": 5, "areasInteres": ["VR", "Educación"], "motivacion": "Quiero aprender XR.",
  "aceptaPolitica": false
}
→ 400 "Debe aceptar la política de tratamiento de datos para continuar."
```

Repite con `"aceptaPolitica": true` cinco veces seguidas (200 cada vez) y una sexta:
```
→ 429 Too Many Requests (límite: 5 por IP cada 10 minutos)
```

El Coordinador revisa y acepta una postulación:
```
GET  {{baseUrl}}/admin/postulaciones?estado=RECIBIDA   Authorization: Bearer {{tokenCoordinador}}
POST {{baseUrl}}/admin/postulaciones/{id}/aceptar       Authorization: Bearer {{tokenCoordinador}}
→ 200 { "miembroId": <nuevo id> }, crea un Miembro ACTIVO automáticamente
```

### Paso 15 — CA-11: guías con visibilidad restringida

```
GET {{baseUrl}}/guias/checklist-dnda
→ 403 (sin token; es INTERNA)

GET {{baseUrl}}/guias/checklist-dnda   Authorization: Bearer {{tokenCoordinador}}
→ 200, incluye version, fechaRevision, responsableNombre

GET {{baseUrl}}/guias/licenciamiento-codigo-abierto
→ 200 sin token (es PÚBLICA)
```

## 5. Referencia rápida de endpoints

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/health` | — | Estado de la API |
| POST | `/auth/login` | — | Login (rate limit: 10/min/IP) |
| GET | `/auth/me` | Bearer | Perfil del token actual |
| GET | `/catalogos/{tipo}` | — | `tipo`: tipos-realidad, motores, dispositivos, roles-tecnicos, areas, programas |
| POST | `/catalogos/{tipo}` | Coordinador | Crear valor de catálogo |
| PATCH | `/catalogos/{tipo}/{id}/desactivar` | Coordinador | 409 si está en uso |
| GET | `/miembros` | — | Directorio público (`?tipo=&programa=&q=`) |
| GET | `/miembros/{slug}` | — | Perfil público + historial |
| GET/PUT | `/me/perfil` | Bearer | Perfil propio |
| GET | `/admin/miembros` | Coordinador | Listado completo |
| PATCH | `/admin/miembros/{id}/estado` | Coordinador | Cambia ACTIVO/EGRESADO/INACTIVO |
| GET | `/proyectos` | — | Catálogo público filtrable |
| GET | `/proyectos/{slug}` | — | Ficha pública (PUBLICADO o ARCHIVADO) |
| POST | `/proyectos` | Bearer | Crea (el creador queda como líder) |
| PUT | `/proyectos/{id}` | Bearer | Líder/colaborador/Coordinador. Campos opcionales: `imagenPortadaUrl`, `urlManual`, `publicoObjetivo`, `caracteristicas` (una por línea) y `galeria` ([{url, descripcion}] en orden; si se omite no se toca) |
| PUT | `/proyectos/{id}/equipo` | Bearer | Reemplaza el equipo |
| POST | `/proyectos/{id}/enviar-revision` | Bearer | Valida ficha técnica |
| POST | `/proyectos/{id}/archivar` \| `/desarchivar` | Bearer | Líder/Coordinador |
| POST | `/proyectos/{id}/aprobar` \| `/rechazar` | Coordinador | Rechazar exige comentario |
| PUT | `/proyectos/{id}/lider` | Coordinador | Reasignar liderazgo |
| GET | `/me/proyectos` | Bearer | Los propios, cualquier estado |
| GET | `/admin/moderacion/proyectos` | Coordinador | Bandeja EN_REVISION |
| GET | `/admin/proyectos/{id}` | Coordinador | Cualquier estado |
| GET | `/admin/proyectos` | Coordinador | Todos los proyectos (`?estado=`), en orden de catálogo |
| PUT | `/admin/proyectos/{id}/presentacion` | Coordinador | `{ destacado, orden }` — posición en el catálogo |
| POST | `/admin/proyectos/{id}/publicar` | Coordinador | Envía a revisión + aprueba (o desarchiva) en un paso |
| DELETE | `/admin/proyectos/{id}` | Coordinador | Borrado lógico |
| POST | `/media` | Bearer | `multipart/form-data`, campo `archivo`: JPG/PNG/WEBP ≤ 5 MB o PDF ≤ 25 MB. Devuelve `{ url: "/uploads/..." }` |
| POST | `/postulaciones` | — | Rate limit: 5/10min/IP |
| GET | `/admin/postulaciones` | Coordinador | `?estado=` |
| PATCH | `/admin/postulaciones/{id}/estado` | Coordinador | |
| POST | `/admin/postulaciones/{id}/aceptar` | Coordinador | Crea Miembro ACTIVO |
| GET | `/noticias` \| `/noticias/{slug}` | — | Solo publicadas |
| POST | `/admin/noticias` | Coordinador | |
| POST | `/admin/noticias/{id}/publicar` \| `/despublicar` | Coordinador | |
| GET | `/guias` \| `/guias/{slug}` | — / Bearer | INTERNA exige autenticación |
| POST/PUT | `/admin/guias` | Coordinador | PUT incrementa versión |
| GET | `/admin/auditoria` | Coordinador | `?desde=&hasta=&usuarioId=&accion=&entidad=` |
| GET | `/admin/auditoria/export.csv` | Coordinador | |

Todas las rutas van precedidas de `{{baseUrl}}` = `http://localhost:5009/api/v1`.

## 6. Formato de errores

Todos los errores usan `application/problem+json`:

```json
{
  "title": "Error de validación",
  "status": 400,
  "detail": "La URL debe tener el formato https://github.com/{owner}/{repo}",
  "errors": { "urlGithub": ["La URL debe tener el formato https://github.com/{owner}/{repo}"] }
}
```

`401` = no autenticado o token inválido/expirado/revocado. `403` = autenticado pero sin
permiso. `404` = no existe. `409` = conflicto de estado (transición inválida, catálogo en
uso, correo duplicado). `429` = límite de tasa excedido.

## 7. Limitaciones conocidas de este MVP (a propósito, no son bugs)

- **Base de datos provisional (InMemory):** cada `dotnet run` empieza desde el seed;
  nada persiste entre reinicios. Ver sección 9 para pasar a PostgreSQL.
- **Sin refresh token:** el JWT dura 60 minutos y no hay renovación. Sí se revoca al
  instante si el miembro deja de estar ACTIVO (se revalida contra la BD en cada
  petición), lo que cubre el efecto que pide RF-008/CA-04 sin necesitar sesión con estado.
- **Sin envío de correo real** (confirmación de cuenta, notificación de postulación):
  no hay servidor SMTP configurado. Los flujos que dependían de esto (RF-007, RF-009,
  RF-047) no están implementados.
- **Sin verificación de GitHub contra su API** (RF-015, SHOULD): solo se valida el
  formato de la URL (RN-03/RF-014, MUST), no que el repositorio exista.
- **Sin anti-spam real** (Turnstile/reCAPTCHA): el rate limiting sí está activo; el
  token anti-spam no se verifica (`AntiSpam:Enabled=false`).
- **Sin subida de imágenes** (galería de proyectos, RF-024): queda para cuando se
  conecte el front, que es quien realmente necesita mostrarlas.
- **Catálogos maestros unificados:** las 6 listas del SRS (tipos de realidad, motores,
  dispositivos, roles técnicos, áreas, programas) viven en una sola tabla con un campo
  `tipo`, no en 6 tablas separadas — mismo comportamiento observable, menos código.

## 8. Qué se probó antes de publicar esta guía

Se ejecutó cada paso de la sección 4 contra la API real (no es un guion sin verificar):
CA-01 (tres variantes), RBAC 401/403, catálogos, CA-03, CA-02, CA-06, CA-05 completo
(crear → editar → enviar a revisión → aprobar → visible en público), CA-04 completo
(autoría preservada + perfil en Egresados + sesión revocada), CA-10 (auditoría con
antes/después), CA-07 (privacidad), CA-08 (rate limit 5/10min confirmado con 6
peticiones reales), CA-11 (403 anónimo / 200 autenticado), y el conflicto 409 al
desactivar un catálogo en uso.

## 9. Cuándo conectes la base de datos real

Un solo interruptor en `appsettings.json` (o variables de entorno):

```json
{ "Database": { "Provider": "Postgres" }, "ConnectionStrings": { "Default": "Host=...;..." } }
```

Con eso, `Program.cs` usa Npgsql en vez de InMemory. Falta entonces generar y aplicar la
migración inicial (`dotnet ef migrations add Inicial`, `dotnet ef database update`) —
el `docker-compose.yml` del repo ya deja un PostgreSQL listo para ese momento
(`docker compose up -d postgres`).
