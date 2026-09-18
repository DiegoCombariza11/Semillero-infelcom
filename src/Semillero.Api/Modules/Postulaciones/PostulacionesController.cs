using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Semillero.Api.Domain;

namespace Semillero.Api.Modules.Postulaciones;

[ApiController]
public class PostulacionesController(PostulacionesService service) : ControllerBase
{
    [HttpPost("api/v1/postulaciones")]
    [EnableRateLimiting("public-form")]
    public async Task<ActionResult<PostulacionDto>> Crear(CrearPostulacionRequest request) =>
        Ok(await service.CrearAsync(request));

    [HttpGet("api/v1/admin/postulaciones")]
    [Authorize(Policy = "Coordinador")]
    public async Task<ActionResult<List<PostulacionDto>>> Listar([FromQuery] EstadoPostulacion? estado) =>
        Ok(await service.ListarAsync(estado));

    [HttpPatch("api/v1/admin/postulaciones/{id:int}/estado")]
    [Authorize(Policy = "Coordinador")]
    public async Task<IActionResult> CambiarEstado(int id, CambiarEstadoPostulacionRequest request)
    {
        await service.CambiarEstadoAsync(id, request);
        return NoContent();
    }

    [HttpPost("api/v1/admin/postulaciones/{id:int}/aceptar")]
    [Authorize(Policy = "Coordinador")]
    public async Task<IActionResult> Aceptar(int id)
    {
        var miembroId = await service.AceptarAsync(id);
        return Ok(new { miembroId });
    }
}
