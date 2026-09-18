using Semillero.Api.Domain;

namespace Semillero.Api.Modules.Proyectos;

public record MiembroEquipoDto(int MiembroId, string NombreCompleto, string RolTecnico);

public record ProyectoPublicoDto(
    int Id, string Titulo, string Slug, string? Resumen, string? Descripcion,
    EstadoDesarrollo EstadoDesarrollo, string? UrlGithub, bool Destacado, string? AreaTematica,
    List<string> TiposRealidad, List<string> Motores, List<string> Dispositivos,
    List<MiembroEquipoDto> Equipo, bool Archivado);

public record ProyectoAdminDto(
    ProyectoPublicoDto Publico, EstadoEditorial EstadoEditorial, int LiderId,
    string? ComentarioRechazo, bool SoloLectura);

public record CrearProyectoRequest(
    string Titulo, string? Resumen, string? Descripcion, DateOnly? FechaInicio, DateOnly? FechaFin,
    EstadoDesarrollo EstadoDesarrollo, int? AreaTematicaId);

public record ActualizarProyectoRequest(
    string Titulo, string? Resumen, string? Descripcion, DateOnly? FechaInicio, DateOnly? FechaFin,
    EstadoDesarrollo EstadoDesarrollo, int? AreaTematicaId, string? UrlGithub,
    List<int> TiposRealidadIds, List<int> MotoresIds, List<int> DispositivosIds);

public record MiembroRolRequest(int MiembroId, int RolTecnicoId);

public record ActualizarEquipoRequest(List<MiembroRolRequest> Equipo);

public record RechazarProyectoRequest(string Comentario);

public record CambiarLiderRequest(int MiembroId);
