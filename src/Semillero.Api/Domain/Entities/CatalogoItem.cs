namespace Semillero.Api.Domain.Entities;

/// <summary>
/// Catálogo maestro único con discriminador de tipo (RF-018, RF-054, RNF-22): sustituye
/// las 6 tablas casi idénticas (TipoRealidad, Motor, Dispositivo, RolTécnico, ÁreaTemática,
/// ProgramaAcadémico) por una sola, evitando 6 entidades/controladores gemelos.
/// </summary>
public class CatalogoItem
{
    public int Id { get; set; }
    public TipoCatalogo Tipo { get; set; }
    public required string Nombre { get; set; }
    public required string Slug { get; set; }
    public bool Activo { get; set; } = true;
}
