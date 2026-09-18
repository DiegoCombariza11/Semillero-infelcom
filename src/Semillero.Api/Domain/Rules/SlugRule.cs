using System.Text;
using System.Text.RegularExpressions;

namespace Semillero.Api.Domain.Rules;

/// <summary>RN-07: slug único y legible por entidad. La unicidad se resuelve con el
/// sufijo -2, -3… que decide el llamador consultando la BD.</summary>
public static partial class SlugRule
{
    [GeneratedRegex(@"[^a-z0-9]+")]
    private static partial Regex NoAlfanumerico();

    public static string Generar(string texto)
    {
        var normalizado = texto.Normalize(NormalizationForm.FormD);
        var sb = new StringBuilder();
        foreach (var c in normalizado)
        {
            var categoria = System.Globalization.CharUnicodeInfo.GetUnicodeCategory(c);
            if (categoria != System.Globalization.UnicodeCategory.NonSpacingMark) sb.Append(c);
        }
        var sinDiacriticos = sb.ToString().Normalize(NormalizationForm.FormC).ToLowerInvariant();
        var slug = NoAlfanumerico().Replace(sinDiacriticos, "-").Trim('-');
        return slug;
    }
}
