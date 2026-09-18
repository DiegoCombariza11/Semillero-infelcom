namespace Semillero.Api.Modules.Noticias;

public record NoticiaDto(int Id, string Titulo, string Slug, string? Resumen, string? Contenido,
    string? Categoria, bool Publicada, DateTime? PublicadaEn);

public record CrearNoticiaRequest(string Titulo, string? Resumen, string? Contenido, string? Categoria);
