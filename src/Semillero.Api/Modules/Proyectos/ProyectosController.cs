using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Semillero.Api.Common;
using Semillero.Api.Domain;

namespace Semillero.Api.Modules.Proyectos;

[ApiController]
public class ProyectosController(ProyectosService service) : ControllerBase
{
    // --- Público (RF-027, CA-03, CA-02, RN-08) ---
    [HttpGet("api/v1/proyectos")]
    public async Task<ActionResult<PagedResult<ProyectoPublicoDto>>> Listar(
        [FromQuery] int? tipoRealidad, [FromQuery] int? motor, [FromQuery] int? dispositivo,
        [FromQuery] EstadoDesarrollo? estadoDesarrollo, [FromQuery] int? area, [FromQuery] int? miembro,
        [FromQuery] string? q, [FromQuery] int page = 1, [FromQuery] int pageSize = 20) =>
        Ok(await service.ListarPublicoAsync(tipoRealidad, motor, dispositivo, estadoDesarrollo, area, miembro, q, page, pageSize));

    [HttpGet("api/v1/proyectos/{slug}")]
    public async Task<ActionResult<ProyectoPublicoDto>> ObtenerPorSlug(string slug) =>
        Ok(await service.ObtenerPublicoPorSlugAsync(slug));

    // --- Del usuario autenticado ---
    [HttpPost("api/v1/proyectos")]
    [Authorize]
    public async Task<ActionResult<ProyectoAdminDto>> Crear(CrearProyectoRequest request) =>
        Ok(await service.CrearAsync(MiembroId(), request));

    [HttpPut("api/v1/proyectos/{id:int}")]
    [Authorize]
    public async Task<IActionResult> Actualizar(int id, ActualizarProyectoRequest request)
    {
        await service.ActualizarAsync(id, MiembroId(), EsCoordinador(), request);
        return NoContent();
    }

    [HttpPut("api/v1/proyectos/{id:int}/equipo")]
    [Authorize]
    public async Task<IActionResult> ActualizarEquipo(int id, ActualizarEquipoRequest request)
    {
        await service.ActualizarEquipoAsync(id, MiembroId(), EsCoordinador(), request);
        return NoContent();
    }

    [HttpPost("api/v1/proyectos/{id:int}/enviar-revision")]
    [Authorize]
    public async Task<IActionResult> EnviarRevision(int id)
    {
        await service.EnviarRevisionAsync(id, MiembroId(), EsCoordinador());
        return NoContent();
    }

    [HttpPost("api/v1/proyectos/{id:int}/archivar")]
    [Authorize]
    public async Task<IActionResult> Archivar(int id)
    {
        await service.ArchivarAsync(id, MiembroId(), EsCoordinador());
        return NoContent();
    }

    [HttpPost("api/v1/proyectos/{id:int}/desarchivar")]
    [Authorize]
    public async Task<IActionResult> Desarchivar(int id)
    {
        await service.DesarchivarAsync(id, MiembroId(), EsCoordinador());
        return NoContent();
    }

    [HttpGet("api/v1/me/proyectos")]
    [Authorize]
    public async Task<ActionResult<List<ProyectoAdminDto>>> MisProyectos([FromQuery] EstadoEditorial? estado) =>
        Ok(await service.ListarMisProyectosAsync(MiembroId(), estado));

    // --- Coordinador ---
    [HttpPost("api/v1/proyectos/{id:int}/aprobar")]
    [Authorize(Policy = "Coordinador")]
    public async Task<IActionResult> Aprobar(int id)
    {
        await service.AprobarAsync(id, true);
        return NoContent();
    }

    [HttpPost("api/v1/proyectos/{id:int}/rechazar")]
    [Authorize(Policy = "Coordinador")]
    public async Task<IActionResult> Rechazar(int id, RechazarProyectoRequest request)
    {
        await service.RechazarAsync(id, true, request);
        return NoContent();
    }

    [HttpPut("api/v1/proyectos/{id:int}/lider")]
    [Authorize(Policy = "Coordinador")]
    public async Task<IActionResult> CambiarLider(int id, CambiarLiderRequest request)
    {
        await service.CambiarLiderAsync(id, request);
        return NoContent();
    }

    [HttpGet("api/v1/admin/moderacion/proyectos")]
    [Authorize(Policy = "Coordinador")]
    public async Task<ActionResult<List<ProyectoAdminDto>>> BandejaModeracion() =>
        Ok(await service.ListarModeracionAsync());

    [HttpGet("api/v1/admin/proyectos")]
    [Authorize(Policy = "Coordinador")]
    public async Task<ActionResult<List<ProyectoAdminDto>>> ListarAdmin([FromQuery] EstadoEditorial? estado) =>
        Ok(await service.ListarTodosAdminAsync(estado));

    [HttpPut("api/v1/admin/proyectos/{id:int}/presentacion")]
    [Authorize(Policy = "Coordinador")]
    public async Task<IActionResult> ActualizarPresentacion(int id, ActualizarPresentacionRequest request)
    {
        await service.ActualizarPresentacionAsync(id, request);
        return NoContent();
    }

    [HttpPost("api/v1/admin/proyectos/{id:int}/publicar")]
    [Authorize(Policy = "Coordinador")]
    public async Task<IActionResult> Publicar(int id)
    {
        await service.PublicarAsync(id, MiembroId());
        return NoContent();
    }

    [HttpDelete("api/v1/admin/proyectos/{id:int}")]
    [Authorize(Policy = "Coordinador")]
    public async Task<IActionResult> Eliminar(int id)
    {
        await service.EliminarAsync(id);
        return NoContent();
    }

    [HttpGet("api/v1/admin/proyectos/{id:int}")]
    [Authorize(Policy = "Coordinador")]
    public async Task<ActionResult<ProyectoAdminDto>> ObtenerAdmin(int id) =>
        Ok(await service.ObtenerAdminAsync(id));

    private int MiembroId() => int.Parse(User.FindFirstValue("miembroId")!);
    private bool EsCoordinador() => User.IsInRole("DocenteCoordinador");
}
