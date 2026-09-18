namespace Semillero.Api.Domain.Rules;

/// <summary>RN-05 / CA-06: al menos un tipo de realidad, un motor y un dispositivo objetivo.</summary>
public static class FichaTecnicaRule
{
    public const string MensajeError = "Debe seleccionar al menos un dispositivo objetivo";

    public static bool EstaCompleta(int cantidadTipos, int cantidadMotores, int cantidadDispositivos) =>
        cantidadTipos > 0 && cantidadMotores > 0 && cantidadDispositivos > 0;
}
