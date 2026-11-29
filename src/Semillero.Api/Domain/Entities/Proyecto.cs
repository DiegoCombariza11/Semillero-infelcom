namespace Semillero.Api.Domain.Entities;

public class Proyecto
{
    public int Id { get; set; }
    public required string Titulo { get; set; }
    public required string Slug { get; set; }
    public string? Resumen { get; set; }
    public string? Descripcion { get; set; }
    public DateOnly? FechaInicio { get; set; }
    public DateOnly? FechaFin { get; set; }
    public EstadoDesarrollo EstadoDesarrollo { get; set; } = EstadoDesarrollo.FORMULACION;
    public EstadoEditorial EstadoEditorial { get; set; } = EstadoEditorial.BORRADOR;

    public int LiderId { get; set; }
    public string? UrlGithub { get; set; }
    public string? ComentarioRechazo { get; set; }
    public bool SoloLectura { get; set; }
    public bool Destacado { get; set; }
    public int? AreaTematicaId { get; set; }

    // Presentación pública del proyecto (portada, manual, ficha descriptiva)
    public string? ImagenPortadaUrl { get; set; }
    public string? UrlManual { get; set; }
    public string? PublicoObjetivo { get; set; }
    /// <summary>Una característica por línea.</summary>
    public string? Caracteristicas { get; set; }
    /// <summary>Posición en el catálogo público: menor número aparece primero.</summary>
    public int Orden { get; set; }

    public DateTime CreadoEn { get; set; } = DateTime.UtcNow;
    public DateTime? ModificadoEn { get; set; }
    public DateTime? EliminadoEn { get; set; }
}

/// <summary>Tabla de asociación N–M entre Proyecto y CatalogoItem (tipos de realidad,
/// motores, dispositivos). Área temática es 1 sola y va directo en Proyecto.AreaTematicaId.</summary>
public class ProyectoCatalogo
{
    public int ProyectoId { get; set; }
    public int CatalogoItemId { get; set; }
}

/// <summary>Equipo del proyecto. Nunca se borra físicamente (RN-04): salir del equipo
/// cierra FechaHasta en vez de eliminar la fila.</summary>
public class ProyectoMiembro
{
    public int ProyectoId { get; set; }
    public int MiembroId { get; set; }
    public int RolTecnicoId { get; set; }
    public DateTime FechaDesde { get; set; } = DateTime.UtcNow;
    public DateTime? FechaHasta { get; set; }
}

/// <summary>Imagen de la galería del proyecto, ordenada por <see cref="Orden"/>.</summary>
public class ProyectoImagen
{
    public int Id { get; set; }
    public int ProyectoId { get; set; }
    public required string Url { get; set; }
    public string? Descripcion { get; set; }
    public int Orden { get; set; }
}
