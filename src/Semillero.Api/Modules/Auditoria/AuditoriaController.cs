using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Semillero.Api.Common;
using Semillero.Api.Data;

namespace Semillero.Api.Modules.Auditoria;

public record RegistroAuditoriaDto(int Id, DateTime Timestamp, int? UsuarioId, string? UsuarioCorreo,
    string Accion, string Entidad, string? EntidadId, string? Ip, string? ValoresAntes, string? ValoresDespues);

/// <summary>RF-055/RF-056/RN-11: consulta de solo lectura. El MVP no expone ningún
/// endpoint de edición/borrado sobre esta tabla — es la forma en que "no puede
/// modificarse mediante la aplicación" (CA-10) se cumple hoy; al migrar a PostgreSQL
/// se añade además el REVOKE UPDATE/DELETE a nivel de motor.</summary>
[ApiController]
[Route("api/v1/admin/auditoria")]
[Authorize(Policy = "Coordinador")]
public class AuditoriaController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<RegistroAuditoriaDto>>> Listar(
        [FromQuery] DateTime? desde, [FromQuery] DateTime? hasta, [FromQuery] int? usuarioId,
        [FromQuery] string? accion, [FromQuery] string? entidad, [FromQuery] int page = 1, [FromQuery] int pageSize = 20) =>
        Ok(await Filtrar(desde, hasta, usuarioId, accion, entidad)
            .OrderByDescending(r => r.Timestamp).Select(r => ADto(r)).ToPagedResultAsync(page, pageSize));

    [HttpGet("export.csv")]
    public async Task<IActionResult> ExportarCsv(
        [FromQuery] DateTime? desde, [FromQuery] DateTime? hasta, [FromQuery] int? usuarioId,
        [FromQuery] string? accion, [FromQuery] string? entidad)
    {
        var registros = await Filtrar(desde, hasta, usuarioId, accion, entidad).OrderByDescending(r => r.Timestamp).ToListAsync();

        var sb = new StringBuilder("Id,Timestamp,UsuarioId,UsuarioCorreo,Accion,Entidad,EntidadId,Ip\n");
        foreach (var r in registros)
            sb.AppendLine($"{r.Id},{r.Timestamp:o},{r.UsuarioId},{r.UsuarioCorreo},{r.Accion},{r.Entidad},{r.EntidadId},{r.Ip}");

        return File(Encoding.UTF8.GetBytes(sb.ToString()), "text/csv", "auditoria.csv");
    }

    private IQueryable<Domain.Entities.RegistroAuditoria> Filtrar(
        DateTime? desde, DateTime? hasta, int? usuarioId, string? accion, string? entidad)
    {
        var query = db.RegistrosAuditoria.AsQueryable();
        if (desde is not null) query = query.Where(r => r.Timestamp >= desde);
        if (hasta is not null) query = query.Where(r => r.Timestamp <= hasta);
        if (usuarioId is not null) query = query.Where(r => r.UsuarioId == usuarioId);
        if (!string.IsNullOrWhiteSpace(accion)) query = query.Where(r => r.Accion == accion);
        if (!string.IsNullOrWhiteSpace(entidad)) query = query.Where(r => r.Entidad == entidad);
        return query;
    }

    private static RegistroAuditoriaDto ADto(Domain.Entities.RegistroAuditoria r) => new(
        r.Id, r.Timestamp, r.UsuarioId, r.UsuarioCorreo, r.Accion, r.Entidad, r.EntidadId, r.Ip, r.ValoresAntes, r.ValoresDespues);
}
