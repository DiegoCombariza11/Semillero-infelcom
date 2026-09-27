namespace Semillero.Api.Domain.Entities;

public class Noticia
{
    public int Id { get; set; }
    public required string Titulo { get; set; }
    public required string Slug { get; set; }
    public string? Resumen { get; set; }
    public string? Contenido { get; set; }
    public string? Categoria { get; set; }
    public int AutorId { get; set; }
    public bool Publicada { get; set; }
    public DateTime? PublicadaEn { get; set; }
    public DateTime CreadaEn { get; set; } = DateTime.UtcNow;
}
