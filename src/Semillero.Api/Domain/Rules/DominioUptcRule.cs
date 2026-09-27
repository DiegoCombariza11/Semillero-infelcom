namespace Semillero.Api.Domain.Rules;

/// <summary>RN-01: correo institucional obligatorio, comparación insensible a mayúsculas,
/// sin subdominios.</summary>
public static class DominioUptcRule
{
    private const string Dominio = "@uptc.edu.co";

    public static bool EsValido(string? correo) =>
        !string.IsNullOrWhiteSpace(correo) && correo.Trim().ToLowerInvariant().EndsWith(Dominio);
}
