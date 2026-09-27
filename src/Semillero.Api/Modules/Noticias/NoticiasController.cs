using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Semillero.Api.Common;
using Semillero.Api.Common.Audit;
using Semillero.Api.Common.Errors;
using Semillero.Api.Data;
using Semillero.Api.Domain.Entities;
using Semillero.Api.Domain.Rules;

namespace Semillero.Api.Modules.Noticias;

/// <summary>RF-040. CRUD directo en el controlador: no hay lógica de negocio propia
/// que justifique un servicio aparte (a diferencia de Proyectos).</summary>
[ApiController]
public class NoticiasController(AppDbContext db, AuditService audit) : ControllerBase
{
    private static NoticiaDto ADto(Noticia n) => new(n.Id, n.Titulo, n.Slug, n.Resumen, n.Contenido, n.Categoria, n.Publicada, n.PublicadaEn);

    [HttpGet("api/v1/noticias")]
    public async Task<ActionResult<PagedResult<NoticiaDto>>> Listar([FromQuery] int page = 1, [FromQuery] int pageSize = 20) =>
        Ok(await db.Noticias.Where(n => n.Publicada).OrderByDescending(n => n.PublicadaEn)
            .Select(n => ADto(n)).ToPagedResultAsync(page, pageSize));

    [HttpGet("api/v1/noticias/{slug}")]
    public async Task<ActionResult<NoticiaDto>> ObtenerPorSlug(string slug)
    {
        var n = await db.Noticias.FirstOrDefaultAsync(x => x.Slug == slug && x.Publicada)
            ?? throw new NotFoundException("Noticia no encontrada.");
        return Ok(ADto(n));
    }

    [HttpGet("api/v1/admin/noticias")]
    [Authorize(Policy = "Coordinador")]
    public async Task<ActionResult<List<NoticiaDto>>> ListarAdmin() =>
        Ok(await db.Noticias.OrderByDescending(n => n.CreadaEn).Select(n => ADto(n)).ToListAsync());

    [HttpPost("api/v1/admin/noticias")]
    [Authorize(Policy = "Coordinador")]
    public async Task<ActionResult<NoticiaDto>> Crear(CrearNoticiaRequest request)
    {
        var autorId = int.Parse(User.FindFirstValue("miembroId")!);
        var n = new Noticia { Titulo = request.Titulo, Slug = SlugRule.Generar(request.Titulo), Resumen = request.Resumen, Contenido = request.Contenido, Categoria = request.Categoria, AutorId = autorId };
        db.Noticias.Add(n);
        await db.SaveChangesAsync();
        await audit.RegistrarAsync("CREAR", "Noticia", n.Id.ToString());
        return Ok(ADto(n));
    }

    [HttpPost("api/v1/admin/noticias/{id:int}/publicar")]
    [Authorize(Policy = "Coordinador")]
    public async Task<IActionResult> Publicar(int id) => await CambiarPublicacion(id, true);

    [HttpPost("api/v1/admin/noticias/{id:int}/despublicar")]
    [Authorize(Policy = "Coordinador")]
    public async Task<IActionResult> Despublicar(int id) => await CambiarPublicacion(id, false);

    private async Task<IActionResult> CambiarPublicacion(int id, bool publicar)
    {
        var n = await db.Noticias.FindAsync(id) ?? throw new NotFoundException("Noticia no encontrada.");
        n.Publicada = publicar;
        n.PublicadaEn = publicar ? DateTime.UtcNow : null;
        await db.SaveChangesAsync();
        await audit.RegistrarAsync(publicar ? "PUBLICAR" : "DESPUBLICAR", "Noticia", id.ToString());
        return NoContent();
    }
}
