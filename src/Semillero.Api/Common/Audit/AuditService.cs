using System.Security.Claims;
using System.Text.Json;
using Semillero.Api.Data;
using Semillero.Api.Domain.Entities;

namespace Semillero.Api.Common.Audit;

/// <summary>RF-055/RF-056/RN-11: registro de auditoría de solo inserción.</summary>
public class AuditService(AppDbContext db, IHttpContextAccessor httpContextAccessor)
{
    public async Task RegistrarAsync(string accion, string entidad, string? entidadId,
        object? antes = null, object? despues = null, int? actorId = null, string? actorCorreo = null)
    {
        var http = httpContextAccessor.HttpContext;
        var usuarioIdClaim = http?.User.FindFirstValue("miembroId");

        db.RegistrosAuditoria.Add(new RegistroAuditoria
        {
            // actorId/actorCorreo cubren el caso de login: la petición aún no trae un
            // Bearer token válido, así que no hay claims de las que leer al actor.
            UsuarioId = actorId ?? (usuarioIdClaim is not null ? int.Parse(usuarioIdClaim) : null),
            UsuarioCorreo = actorCorreo ?? http?.User.FindFirstValue(ClaimTypes.Email),
            Accion = accion,
            Entidad = entidad,
            EntidadId = entidadId,
            Ip = http?.Connection.RemoteIpAddress?.ToString(),
            ValoresAntes = antes is null ? null : JsonSerializer.Serialize(antes),
            ValoresDespues = despues is null ? null : JsonSerializer.Serialize(despues)
        });
        await db.SaveChangesAsync();
    }
}
