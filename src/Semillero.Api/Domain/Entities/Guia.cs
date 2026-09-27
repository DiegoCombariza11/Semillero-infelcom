namespace Semillero.Api.Domain.Entities;

public class Guia
{
    public int Id { get; set; }
    public required string Titulo { get; set; }
    public required string Slug { get; set; }
    public string? Categoria { get; set; }
    public string? Contenido { get; set; }
    public Visibilidad Visibilidad { get; set; } = Visibilidad.PUBLICA;
    public int Version { get; set; } = 1;
    public DateOnly FechaRevision { get; set; } = DateOnly.FromDateTime(DateTime.UtcNow);
    public int ResponsableId { get; set; }
}
