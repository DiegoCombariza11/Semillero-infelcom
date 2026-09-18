using System.Text.RegularExpressions;

namespace Semillero.Api.Domain.Rules;

/// <summary>RN-03 / RF-014 / CA-02: https://github.com/{owner}/{repo}, sin rutas extra ni .git final.</summary>
public static partial class GithubUrlRule
{
    [GeneratedRegex(@"^https://github\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$")]
    private static partial Regex Patron();

    public const string MensajeError = "La URL debe tener el formato https://github.com/{owner}/{repo}";

    public static bool EsValida(string? url) =>
        !string.IsNullOrWhiteSpace(url) && !url.EndsWith(".git") && Patron().IsMatch(url);
}
