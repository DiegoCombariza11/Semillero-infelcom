namespace Semillero.Api.Domain.Rules;

/// <summary>URLs de multimedia (portada, galería, manual): rutas relativas del propio
/// portal (/assets/..., /uploads/...) o enlaces https absolutos. Bloquea esquemas como
/// javascript: o data: que permitirían inyectar contenido al renderizar en el front.</summary>
public static class MediaUrlRule
{
    public const string MensajeError = "La URL debe ser una ruta relativa que empiece por '/' o un enlace https://";

    public static bool EsValida(string? url)
    {
        if (string.IsNullOrWhiteSpace(url) || url.Length > 500 || url.Any(char.IsWhiteSpace)) return false;
        if (url.StartsWith('/')) return !url.StartsWith("//") && !url.Contains('\\');
        return Uri.TryCreate(url, UriKind.Absolute, out var uri) && uri.Scheme == Uri.UriSchemeHttps;
    }
}
