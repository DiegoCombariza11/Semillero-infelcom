namespace Semillero.Api.Domain.Rules;

using Semillero.Api.Domain;

public enum AccionEditorial { ENVIAR_REVISION, APROBAR, RECHAZAR, ARCHIVAR, DESARCHIVAR }

/// <summary>§8.3 del SRS: BORRADOR → EN_REVISIÓN → PUBLICADO/RECHAZADO → ARCHIVADO.
/// Solo el Coordinador aprueba/rechaza (RF-026); esa verificación de rol se hace en el
/// servicio, no aquí — esta regla solo conoce la máquina de estados.</summary>
public static class TransicionEditorialRule
{
    public static EstadoEditorial Aplicar(EstadoEditorial actual, AccionEditorial accion) => (actual, accion) switch
    {
        (EstadoEditorial.BORRADOR, AccionEditorial.ENVIAR_REVISION) => EstadoEditorial.EN_REVISION,
        (EstadoEditorial.EN_REVISION, AccionEditorial.APROBAR) => EstadoEditorial.PUBLICADO,
        (EstadoEditorial.EN_REVISION, AccionEditorial.RECHAZAR) => EstadoEditorial.BORRADOR,
        (EstadoEditorial.BORRADOR, AccionEditorial.ARCHIVAR) => EstadoEditorial.ARCHIVADO,
        (EstadoEditorial.PUBLICADO, AccionEditorial.ARCHIVAR) => EstadoEditorial.ARCHIVADO,
        (EstadoEditorial.ARCHIVADO, AccionEditorial.DESARCHIVAR) => EstadoEditorial.PUBLICADO,
        _ => throw new TransicionInvalidaException($"No se puede ejecutar '{accion}' desde el estado '{actual}'.")
    };
}

/// <summary>Transición no permitida por la máquina de estados; el API la traduce a 409.</summary>
public class TransicionInvalidaException(string message) : InvalidOperationException(message);
