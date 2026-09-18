namespace Semillero.Api.Domain.Entities;

/// <summary>Solo inserción (RN-11, CA-10). El MVP no expone ningún endpoint de
/// UPDATE/DELETE sobre esta tabla; la inmutabilidad real a nivel de motor
/// (REVOKE UPDATE/DELETE) se añade al migrar a PostgreSQL.</summary>
public class RegistroAuditoria
{
    public int Id { get; set; }
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    public int? UsuarioId { get; set; }
    public string? UsuarioCorreo { get; set; }
    public required string Accion { get; set; }
    public required string Entidad { get; set; }
    public string? EntidadId { get; set; }
    public string? Ip { get; set; }
    public string? ValoresAntes { get; set; }
    public string? ValoresDespues { get; set; }
}
