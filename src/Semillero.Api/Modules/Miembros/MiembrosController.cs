using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Semillero.Api.Common;
using Semillero.Api.Common.Errors;
using Semillero.Api.Data;
using Semillero.Api.Domain;

namespace Semillero.Api.Modules.Miembros;

[ApiController]
public class MiembrosController(AppDbContext db, MiembrosService service) : ControllerBase
{
    // --- Público (RF-038) ---
    [HttpGet("api/v1/miembros")]
    public async Task<ActionResult<PagedResult<MiembroPublicoDto>>> Listar(
        [FromQuery] TipoVinculacion? tipo, [FromQuery] string? programa, [FromQuery] string? q,
        [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var query = db.Miembros.AsQueryable();
        if (tipo is not null) query = query.Where(m => m.TipoVinculacion == tipo);
        if (!string.IsNullOrWhiteSpace(programa)) query = query.Where(m => m.ProgramaAcademico == programa);
        if (!string.IsNullOrWhiteSpace(q)) query = query.Where(m => (m.Nombres + " " + m.Apellidos).Contains(q));

        var result = await query.OrderBy(m => m.Apellidos)
            .Select(m => MiembrosService.ADto(m)).ToPagedResultAsync(page, pageSize);
        return Ok(result);
    }

    [HttpGet("api/v1/miembros/{slug}")]
    public async Task<ActionResult<MiembroDetalleDto>> ObtenerPorSlug(string slug) =>
        Ok(await service.ObtenerPorSlugAsync(slug));

    // --- Perfil propio (RF-035) ---
    [HttpGet("api/v1/me/perfil")]
    [Authorize]
    public async Task<ActionResult<MiPerfilDto>> MiPerfil()
    {
        var m = await MiembroActualAsync();
        return Ok(new MiPerfilDto(m.Id, m.Nombres, m.Apellidos, m.CorreoInstitucional, m.TipoVinculacion,
            m.ProgramaAcademico, m.Bio, m.Foto, m.MostrarCorreo, m.Telefono, m.CorreoPersonal,
            m.GithubUrl, m.OrcidUrl, m.PortafolioUrl));
    }

    [HttpPut("api/v1/me/perfil")]
    [Authorize]
    public async Task<IActionResult> ActualizarMiPerfil(ActualizarMiPerfilRequest request)
    {
        var m = await MiembroActualAsync();
        m.Bio = request.Bio;
        m.Foto = request.Foto;
        m.MostrarCorreo = request.MostrarCorreo;
        m.Telefono = request.Telefono;
        m.CorreoPersonal = request.CorreoPersonal;
        m.GithubUrl = request.GithubUrl;
        m.OrcidUrl = request.OrcidUrl;
        m.PortafolioUrl = request.PortafolioUrl;
        await db.SaveChangesAsync();
        return NoContent();
    }

    // --- Administración (Coordinador) ---
    [HttpGet("api/v1/admin/miembros")]
    [Authorize(Policy = "Coordinador")]
    public async Task<ActionResult<PagedResult<MiPerfilDto>>> ListarAdmin([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var result = await db.Miembros.OrderBy(m => m.Apellidos)
            .Select(m => new MiPerfilDto(m.Id, m.Nombres, m.Apellidos, m.CorreoInstitucional, m.TipoVinculacion,
                m.ProgramaAcademico, m.Bio, m.Foto, m.MostrarCorreo, m.Telefono, m.CorreoPersonal,
                m.GithubUrl, m.OrcidUrl, m.PortafolioUrl))
            .ToPagedResultAsync(page, pageSize);
        return Ok(result);
    }

    [HttpPatch("api/v1/admin/miembros/{id:int}/estado")]
    [Authorize(Policy = "Coordinador")]
    public async Task<IActionResult> CambiarEstado(int id, CambiarEstadoMiembroRequest request)
    {
        await service.CambiarEstadoAsync(id, request);
        return NoContent();
    }

    private async Task<Domain.Entities.Miembro> MiembroActualAsync()
    {
        var id = int.Parse(User.FindFirstValue("miembroId")!);
        return await db.Miembros.FindAsync(id) ?? throw new NotFoundException("Miembro no encontrado.");
    }
}
