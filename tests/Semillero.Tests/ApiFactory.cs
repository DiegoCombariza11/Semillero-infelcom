using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace Semillero.Tests;

/// <summary>Levanta la API real en memoria con una base InMemory y un directorio de
/// multimedia propios, para que cada clase de tests trabaje sobre datos semilla limpios.</summary>
public class ApiFactory : WebApplicationFactory<Program>
{
    public const string Password = "Semillero2026!";
    public const string Coordinador = "coordinador@uptc.edu.co";
    public const string Ana = "ana.gomez@uptc.edu.co";

    public static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() }
    };

    public string StoragePath { get; } = Path.Combine(Path.GetTempPath(), "semillero-tests", Guid.NewGuid().ToString("N"));
    private readonly Dictionary<string, string> _tokens = new();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Development");
        builder.UseSetting("Database:Provider", "InMemory");
        builder.UseSetting("Database:InMemoryName", $"tests-{Guid.NewGuid():N}");
        builder.UseSetting("Storage:Path", StoragePath);
    }

    /// <summary>Cliente autenticado. El token se reutiliza para no chocar con el rate limit de login.</summary>
    public async Task<HttpClient> ClientAsync(string? correo = null)
    {
        var client = CreateClient();
        if (correo is null) return client;

        if (!_tokens.TryGetValue(correo, out var token))
        {
            var response = await client.PostAsJsonAsync("/api/v1/auth/login", new { correo, password = Password });
            response.EnsureSuccessStatusCode();
            token = (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("token").GetString()!;
            _tokens[correo] = token;
        }
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return client;
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (Directory.Exists(StoragePath)) Directory.Delete(StoragePath, recursive: true);
    }
}
