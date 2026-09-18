using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Semillero.Api.Common.Audit;
using Semillero.Api.Common.Errors;
using Semillero.Api.Data;
using Semillero.Api.Domain;
using Semillero.Api.Domain.Entities;
using Semillero.Api.Domain.Rules;

namespace Semillero.Api.Modules.Guias;

[ApiController]
public class GuiasController(AppDbContext db, AuditService audit) : ControllerBase
{
    [HttpGet("api/v1/guias")]
    public async Task<ActionResult<List<GuiaListadoDto>>> Listar([FromQuery] string? categoria)
    {
        // RF-049: visibilidad controlada en backend, no en el front.
        var esAutenticado = User.Identity?.IsAuthenticated == true;
        var query = db.Guias.Where(g => esAutenticado || g.Visibilidad == Visibilidad.PUBLICA);
        if (!string.IsNullOrWhiteSpace(categoria)) query = query.Where(g => g.Categoria == categoria);

        var lista = await query.Select(g => new GuiaListadoDto(g.Id, g.Titulo, g.Slug, g.Categoria, g.Visibilidad)).ToListAsync();
        return Ok(lista);
    }

    [HttpGet("api/v1/guias/{slug}")]
    public async Task<ActionResult<GuiaDetalleDto>> ObtenerPorSlug(string slug)
    {
        var g = await db.Guias.FirstOrDefaultAsync(x => x.Slug == slug) ?? throw new NotFoundException("Guía no encontrada.");

        // CA-11: guía INTERNA solicitada sin autenticación → 403 sin exponer contenido.
        if (g.Visibilidad == Visibilidad.INTERNA && User.Identity?.IsAuthenticated != true)
            throw new ForbiddenException("Esta guía requiere una cuenta institucional autenticada.");

        var responsable = await db.Miembros.FindAsync(g.ResponsableId);
        return Ok(new GuiaDetalleDto(g.Id, g.Titulo, g.Slug, g.Categoria, g.Contenido, g.Visibilidad, g.Version,
            g.FechaRevision, responsable is null ? "—" : $"{responsable.Nombres} {responsable.Apellidos}"));
    }

    [HttpPost("api/v1/admin/guias")]
    [Authorize(Policy = "Coordinador")]
    public async Task<ActionResult<GuiaDetalleDto>> Crear(CrearGuiaRequest request)
    {
        var responsableId = int.Parse(User.FindFirstValue("miembroId")!);
        var g = new Guia
        {
            Titulo = request.Titulo, Slug = SlugRule.Generar(request.Titulo), Categoria = request.Categoria,
            Contenido = request.Contenido, Visibilidad = request.Visibilidad, ResponsableId = responsableId
        };
        db.Guias.Add(g);
        await db.SaveChangesAsync();
        await audit.RegistrarAsync("CREAR", "Guia", g.Id.ToString());
        return Ok(new GuiaDetalleDto(g.Id, g.Titulo, g.Slug, g.Categoria, g.Contenido, g.Visibilidad, g.Version, g.FechaRevision, ""));
    }

    [HttpPut("api/v1/admin/guias/{id:int}")]
    [Authorize(Policy = "Coordinador")]
    public async Task<IActionResult> Actualizar(int id, ActualizarGuiaRequest request)
    {
        var g = await db.Guias.FindAsync(id) ?? throw new NotFoundException("Guía no encontrada.");
        g.Categoria = request.Categoria;
        g.Contenido = request.Contenido;
        g.Visibilidad = request.Visibilidad;
        g.Version += 1; // RF-050: cada edición incrementa versión y fecha de revisión.
        g.FechaRevision = DateOnly.FromDateTime(DateTime.UtcNow);
        await db.SaveChangesAsync();
        await audit.RegistrarAsync("ACTUALIZAR", "Guia", id.ToString(), despues: new { g.Version });
        return NoContent();
    }
}
