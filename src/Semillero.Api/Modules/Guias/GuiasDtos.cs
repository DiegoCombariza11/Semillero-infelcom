using Semillero.Api.Domain;

namespace Semillero.Api.Modules.Guias;

public record GuiaListadoDto(int Id, string Titulo, string Slug, string? Categoria, Visibilidad Visibilidad);

public record GuiaDetalleDto(int Id, string Titulo, string Slug, string? Categoria, string? Contenido,
    Visibilidad Visibilidad, int Version, DateOnly FechaRevision, string ResponsableNombre);

public record CrearGuiaRequest(string Titulo, string? Categoria, string? Contenido, Visibilidad Visibilidad);

public record ActualizarGuiaRequest(string? Categoria, string? Contenido, Visibilidad Visibilidad);
