namespace Semillero.Api.Modules.Catalogos;

public record CatalogoItemDto(int Id, string Nombre, string Slug, bool Activo);

public record CrearCatalogoItemRequest(string Nombre);
