namespace Semillero.Api.Domain.Entities;

/// <summary>
/// Miembro + Usuario fusionados en una sola tabla para el MVP (RN-10 simplificado:
/// un Miembro puede no tener PasswordHash, en cuyo caso no puede autenticarse).
/// ponytail: separar en Miembro/Usuario si algún día un miembro necesita más de una
/// cuenta o un proveedor SSO distinto por miembro; hoy es 1:1 siempre.
/// </summary>
public class Miembro
{
    public int Id { get; set; }
    public required string Nombres { get; set; }
    public required string Apellidos { get; set; }
    public required string Slug { get; set; }
    public required string CorreoInstitucional { get; set; }
    public TipoVinculacion TipoVinculacion { get; set; }
    public string? ProgramaAcademico { get; set; }
    public EstadoMiembro Estado { get; set; } = EstadoMiembro.ACTIVO;
    public DateOnly FechaIngreso { get; set; }
    public string? Bio { get; set; }
    public string? Foto { get; set; }
    public bool MostrarCorreo { get; set; }

    // Datos privados (RN-06): nunca se exponen en DTOs públicos
    public string? Telefono { get; set; }
    public string? CorreoPersonal { get; set; }

    // Enlaces académicos/profesionales
    public string? GithubUrl { get; set; }
    public string? OrcidUrl { get; set; }
    public string? PortafolioUrl { get; set; }

    // Cuenta (fusión de Usuario)
    public string? PasswordHash { get; set; }
    public bool EsCoordinador { get; set; }

    public DateTime? EliminadoEn { get; set; }

    public bool TieneCuenta => PasswordHash is not null;
}
