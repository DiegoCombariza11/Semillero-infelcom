using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Semillero.Api.Common.Audit;
using Semillero.Api.Common.Errors;
using Semillero.Api.Data;
using Semillero.Api.Domain;
using Semillero.Api.Domain.Rules;

namespace Semillero.Api.Modules.Catalogos;

/// <summary>RF-018, RF-054, RNF-22: un único endpoint parametrizado por tipo en vez de
/// 6 controladores casi idénticos (tipos-realidad, motores, dispositivos, roles-tecnicos,
/// areas, programas).</summary>
[ApiController]
[Route("api/v1/catalogos/{tipo}")]
public class CatalogosController(AppDbContext db, AuditService audit) : ControllerBase
{
    private static readonly Dictionary<string, TipoCatalogo> Mapa = new()
    {
        ["tipos-realidad"] = TipoCatalogo.TIPO_REALIDAD,
        ["motores"] = TipoCatalogo.MOTOR,
        ["dispositivos"] = TipoCatalogo.DISPOSITIVO,
        ["roles-tecnicos"] = TipoCatalogo.ROL_TECNICO,
        ["areas"] = TipoCatalogo.AREA_TEMATICA,
        ["programas"] = TipoCatalogo.PROGRAMA_ACADEMICO
    };

    private static TipoCatalogo Resolver(string tipo) =>
        Mapa.TryGetValue(tipo, out var t) ? t : throw new NotFoundException($"Catálogo '{tipo}' no existe.");

    [HttpGet]
    public async Task<ActionResult<List<CatalogoItemDto>>> Listar(string tipo, [FromQuery] bool incluirInactivos = false)
    {
        var t = Resolver(tipo);
        var query = db.CatalogoItems.Where(c => c.Tipo == t);
        if (!incluirInactivos) query = query.Where(c => c.Activo);

        var items = await query.OrderBy(c => c.Nombre)
            .Select(c => new CatalogoItemDto(c.Id, c.Nombre, c.Slug, c.Activo))
            .ToListAsync();
        return Ok(items);
    }

    [HttpPost]
    [Authorize(Policy = "Coordinador")]
    public async Task<ActionResult<CatalogoItemDto>> Crear(string tipo, CrearCatalogoItemRequest request)
    {
        var t = Resolver(tipo);
        var item = new Domain.Entities.CatalogoItem
        {
            Tipo = t, Nombre = request.Nombre, Slug = SlugRule.Generar(request.Nombre)
        };
        db.CatalogoItems.Add(item);
        await db.SaveChangesAsync();
        await audit.RegistrarAsync("CREAR", "CatalogoItem", item.Id.ToString(), despues: item);
        return Ok(new CatalogoItemDto(item.Id, item.Nombre, item.Slug, item.Activo));
    }

    [HttpPatch("{id:int}/desactivar")]
    [Authorize(Policy = "Coordinador")]
    public async Task<IActionResult> Desactivar(string tipo, int id)
    {
        Resolver(tipo);
        var item = await db.CatalogoItems.FindAsync(id) ?? throw new NotFoundException("Valor de catálogo no encontrado.");

        var enUso = await db.ProyectoCatalogos.AnyAsync(pc => pc.CatalogoItemId == id);
        if (enUso) throw new ConflictException("El valor está en uso por al menos un proyecto y no puede desactivarse.");

        item.Activo = false;
        await db.SaveChangesAsync();
        await audit.RegistrarAsync("DESACTIVAR", "CatalogoItem", id.ToString());
        return NoContent();
    }
}
