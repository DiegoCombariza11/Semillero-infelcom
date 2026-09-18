using Semillero.Api.Domain;

namespace Semillero.Api.Modules.Miembros;

public record MiembroPublicoDto(
    int Id, string Nombres, string Apellidos, string Slug, TipoVinculacion TipoVinculacion,
    string? ProgramaAcademico, string? Bio, string? Foto, string? GithubUrl, string? OrcidUrl,
    string? PortafolioUrl, string? CorreoInstitucional);

public record HistorialProyectoDto(string Titulo, string Slug, string RolTecnico, bool Archivado);

public record MiembroDetalleDto(MiembroPublicoDto Perfil, List<HistorialProyectoDto> HistorialProyectos);

public record MiPerfilDto(
    int Id, string Nombres, string Apellidos, string CorreoInstitucional, TipoVinculacion TipoVinculacion,
    string? ProgramaAcademico, string? Bio, string? Foto, bool MostrarCorreo, string? Telefono,
    string? CorreoPersonal, string? GithubUrl, string? OrcidUrl, string? PortafolioUrl);

public record ActualizarMiPerfilRequest(
    string? Bio, string? Foto, bool MostrarCorreo, string? Telefono, string? CorreoPersonal,
    string? GithubUrl, string? OrcidUrl, string? PortafolioUrl);

public record CrearMiembroRequest(
    string Nombres, string Apellidos, string CorreoInstitucional, TipoVinculacion TipoVinculacion,
    string? ProgramaAcademico, bool CrearCuenta, string? Password);

public record CambiarEstadoMiembroRequest(EstadoMiembro Estado, string Motivo);
