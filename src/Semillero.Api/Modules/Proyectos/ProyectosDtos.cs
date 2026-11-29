using Semillero.Api.Domain;

namespace Semillero.Api.Modules.Proyectos;

public record MiembroEquipoDto(int MiembroId, string NombreCompleto, string RolTecnico);

public record ImagenDto(int Id, string Url, string? Descripcion);

public record ProyectoPublicoDto(
    int Id, string Titulo, string Slug, string? Resumen, string? Descripcion,
    EstadoDesarrollo EstadoDesarrollo, string? UrlGithub, bool Destacado, string? AreaTematica,
    List<string> TiposRealidad, List<string> Motores, List<string> Dispositivos,
    List<MiembroEquipoDto> Equipo, bool Archivado,
    DateOnly? FechaInicio, DateOnly? FechaFin, string? ImagenPortadaUrl, string? UrlManual,
    string? PublicoObjetivo, List<string> Caracteristicas, int Orden, List<ImagenDto> Galeria);

public record ProyectoAdminDto(
    ProyectoPublicoDto Publico, EstadoEditorial EstadoEditorial, int LiderId,
    string? ComentarioRechazo, bool SoloLectura,
    int? AreaTematicaId, List<int> TiposRealidadIds, List<int> MotoresIds, List<int> DispositivosIds,
    string? LiderNombre);

public record CrearProyectoRequest(
    string Titulo, string? Resumen, string? Descripcion, DateOnly? FechaInicio, DateOnly? FechaFin,
    EstadoDesarrollo EstadoDesarrollo, int? AreaTematicaId);

public record ActualizarProyectoRequest(
    string Titulo, string? Resumen, string? Descripcion, DateOnly? FechaInicio, DateOnly? FechaFin,
    EstadoDesarrollo EstadoDesarrollo, int? AreaTematicaId, string? UrlGithub,
    List<int> TiposRealidadIds, List<int> MotoresIds, List<int> DispositivosIds,
    string? ImagenPortadaUrl = null, string? UrlManual = null, string? PublicoObjetivo = null,
    string? Caracteristicas = null, List<ImagenRequest>? Galeria = null);

/// <summary>Galería completa en el orden deseado. Si es null en el PUT, la galería no se toca.</summary>
public record ImagenRequest(string Url, string? Descripcion);

public record ActualizarPresentacionRequest(bool Destacado, int Orden);

public record MiembroRolRequest(int MiembroId, int RolTecnicoId);

public record ActualizarEquipoRequest(List<MiembroRolRequest> Equipo);

public record RechazarProyectoRequest(string Comentario);

public record CambiarLiderRequest(int MiembroId);
