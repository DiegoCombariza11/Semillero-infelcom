namespace Semillero.Api.Common.Errors;

/// <summary>Error de regla de negocio → 400 con el formato ProblemDetails+errors que
/// espera el front (mensajes literales de los criterios de aceptación).</summary>
public class DomainException(string campo, string mensaje) : Exception(mensaje)
{
    public string Campo { get; } = campo;
}

/// <summary>403 sin filtrar si fue "no encontrado" o "no autorizado" (evita enumeración,
/// p. ej. RN-02).</summary>
public class ForbiddenException(string mensaje) : Exception(mensaje);

/// <summary>404.</summary>
public class NotFoundException(string mensaje) : Exception(mensaje);

/// <summary>409 (conflicto de estado, p. ej. catálogo en uso, transición inválida).</summary>
public class ConflictException(string mensaje) : Exception(mensaje);
