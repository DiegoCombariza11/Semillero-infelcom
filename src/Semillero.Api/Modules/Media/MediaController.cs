using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Semillero.Api.Common.Audit;
using Semillero.Api.Common.Errors;

namespace Semillero.Api.Modules.Media;

public record MediaSubidaResponse(string Url, string NombreOriginal, long Bytes);

/// <summary>Subida de multimedia de proyectos (portada, galería, manual PDF). El archivo se
/// guarda con un nombre aleatorio en el almacenamiento local y se sirve en /uploads. El tipo
/// se valida por firma binaria (magic bytes), no por la extensión ni el Content-Type que
/// envía el cliente.</summary>
[ApiController]
[Route("api/v1/media")]
public class MediaController(MediaStorage storage, AuditService audit) : ControllerBase
{
    public const long MaxImagenBytes = 5 * 1024 * 1024;
    public const long MaxPdfBytes = 25 * 1024 * 1024;

    [HttpPost]
    [Authorize]
    [RequestSizeLimit(MaxPdfBytes + 1024 * 1024)]
    public async Task<ActionResult<MediaSubidaResponse>> Subir(IFormFile? archivo)
    {
        if (archivo is null || archivo.Length == 0)
            throw new DomainException("archivo", "Debes adjuntar un archivo.");

        var cabecera = new byte[12];
        await using (var lectura = archivo.OpenReadStream())
            _ = await lectura.ReadAtLeastAsync(cabecera, cabecera.Length, throwOnEndOfStream: false);

        var extension = DetectarExtension(cabecera)
            ?? throw new DomainException("archivo", "Formato no permitido. Usa JPG, PNG, WEBP o PDF.");

        var limite = extension == ".pdf" ? MaxPdfBytes : MaxImagenBytes;
        if (archivo.Length > limite)
            throw new DomainException("archivo", $"El archivo supera el tamaño máximo de {limite / (1024 * 1024)} MB.");

        var url = await storage.GuardarAsync(archivo, extension);
        await audit.RegistrarAsync("SUBIR_MEDIA", "Media", url, despues: new { archivo.FileName, archivo.Length });
        return Ok(new MediaSubidaResponse(url, Path.GetFileName(archivo.FileName), archivo.Length));
    }

    public static string? DetectarExtension(ReadOnlySpan<byte> h)
    {
        if (h.Length >= 3 && h[0] == 0xFF && h[1] == 0xD8 && h[2] == 0xFF) return ".jpg";
        if (h.Length >= 8 && h[..8].SequenceEqual(new byte[] { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A })) return ".png";
        if (h.Length >= 12 && h[..4].SequenceEqual("RIFF"u8) && h[8..12].SequenceEqual("WEBP"u8)) return ".webp";
        if (h.Length >= 5 && h[..5].SequenceEqual("%PDF-"u8)) return ".pdf";
        return null;
    }
}

public class MediaStorage(IConfiguration config, IWebHostEnvironment env)
{
    public const string RutaPublica = "/uploads";

    public string Directorio { get; } = Path.GetFullPath(
        config["Storage:Path"] is { Length: > 0 } ruta ? ruta : Path.Combine(env.ContentRootPath, "storage", "uploads"));

    public async Task<string> GuardarAsync(IFormFile archivo, string extension)
    {
        Directory.CreateDirectory(Directorio);
        var nombre = $"{Guid.NewGuid():N}{extension}";
        await using var destino = File.Create(Path.Combine(Directorio, nombre));
        await archivo.CopyToAsync(destino);
        return $"{RutaPublica}/{nombre}";
    }
}
