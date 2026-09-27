using Semillero.Api.Domain;

namespace Semillero.Api.Modules.Postulaciones;

public record CrearPostulacionRequest(
    string Nombres, string CodigoEstudiantil, string Correo, string? ProgramaAcademico,
    int? Semestre, List<string>? AreasInteres, string? Motivacion, bool AceptaPolitica);

public record PostulacionDto(
    int Id, string Nombres, string Correo, string? ProgramaAcademico, EstadoPostulacion Estado,
    string? Motivo, int? MiembroCreadoId, DateTime CreadaEn);

public record CambiarEstadoPostulacionRequest(EstadoPostulacion Estado, string? Motivo);
