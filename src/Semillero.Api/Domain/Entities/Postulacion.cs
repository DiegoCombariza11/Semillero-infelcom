namespace Semillero.Api.Domain.Entities;

public class Postulacion
{
    public int Id { get; set; }
    public required string Nombres { get; set; }
    public required string CodigoEstudiantil { get; set; }
    public required string Correo { get; set; }
    public string? ProgramaAcademico { get; set; }
    public int? Semestre { get; set; }
    public string? AreasInteres { get; set; } // csv simple para el MVP
    public string? Motivacion { get; set; }
    public bool AceptaPolitica { get; set; }
    public EstadoPostulacion Estado { get; set; } = EstadoPostulacion.RECIBIDA;
    public string? Motivo { get; set; }
    public int? MiembroCreadoId { get; set; }
    public DateTime CreadaEn { get; set; } = DateTime.UtcNow;
}
