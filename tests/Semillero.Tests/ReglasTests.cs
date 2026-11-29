using Semillero.Api.Domain;
using Semillero.Api.Domain.Rules;
using Semillero.Api.Modules.Media;

namespace Semillero.Tests;

public class ReglasTests
{
    [Theory]
    [InlineData("/assets/proyectos/x/portada.jpg", true)]
    [InlineData("/uploads/abc.png", true)]
    [InlineData("https://cdn.uptc.edu.co/a.jpg", true)]
    [InlineData("http://inseguro.com/a.jpg", false)]
    [InlineData("javascript:alert(1)", false)]
    [InlineData("data:image/png;base64,AAAA", false)]
    [InlineData("//evil.com/a.jpg", false)]
    [InlineData("/ruta con espacios.jpg", false)]
    [InlineData("/..\\windows", false)]
    [InlineData("", false)]
    public void MediaUrlRule_valida_rutas_relativas_y_https(string url, bool esperado) =>
        Assert.Equal(esperado, MediaUrlRule.EsValida(url));

    [Theory]
    [InlineData("Analítica de Datos VR-UPTC", "analitica-de-datos-vr-uptc")]
    [InlineData("SPACEAPP VR-UPTC", "spaceapp-vr-uptc")]
    [InlineData("  ¡Dinosaur   Island!  ", "dinosaur-island")]
    public void SlugRule_genera_slugs_legibles(string titulo, string esperado) =>
        Assert.Equal(esperado, SlugRule.Generar(titulo));

    [Theory]
    [InlineData("https://github.com/infelcom/museo-vr", true)]
    [InlineData("https://github.com/infelcom/museo-vr.git", false)]
    [InlineData("https://github.com/infelcom", false)]
    [InlineData("https://gitlab.com/infelcom/museo-vr", false)]
    public void GithubUrlRule_exige_owner_y_repo(string url, bool esperado) =>
        Assert.Equal(esperado, GithubUrlRule.EsValida(url));

    [Fact]
    public void Transicion_editorial_sigue_la_maquina_de_estados()
    {
        Assert.Equal(EstadoEditorial.EN_REVISION, TransicionEditorialRule.Aplicar(EstadoEditorial.BORRADOR, AccionEditorial.ENVIAR_REVISION));
        Assert.Equal(EstadoEditorial.PUBLICADO, TransicionEditorialRule.Aplicar(EstadoEditorial.EN_REVISION, AccionEditorial.APROBAR));
        Assert.Equal(EstadoEditorial.BORRADOR, TransicionEditorialRule.Aplicar(EstadoEditorial.EN_REVISION, AccionEditorial.RECHAZAR));
        Assert.Equal(EstadoEditorial.PUBLICADO, TransicionEditorialRule.Aplicar(EstadoEditorial.ARCHIVADO, AccionEditorial.DESARCHIVAR));
    }

    [Fact]
    public void Transicion_invalida_lanza_excepcion_de_dominio() =>
        Assert.Throws<TransicionInvalidaException>(() =>
            TransicionEditorialRule.Aplicar(EstadoEditorial.PUBLICADO, AccionEditorial.APROBAR));

    [Fact]
    public void Ficha_tecnica_requiere_tipo_motor_y_dispositivo()
    {
        Assert.True(FichaTecnicaRule.EstaCompleta(1, 1, 1));
        Assert.False(FichaTecnicaRule.EstaCompleta(1, 1, 0));
    }

    [Theory]
    [InlineData(new byte[] { 0xFF, 0xD8, 0xFF, 0xE0 }, ".jpg")]
    [InlineData(new byte[] { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A }, ".png")]
    [InlineData(new byte[] { 0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50 }, ".webp")]
    [InlineData(new byte[] { 0x25, 0x50, 0x44, 0x46, 0x2D, 0x31 }, ".pdf")]
    [InlineData(new byte[] { 0x3C, 0x73, 0x63, 0x72, 0x69, 0x70, 0x74 }, null)]
    [InlineData(new byte[] { 0x4D, 0x5A, 0x90, 0x00 }, null)]
    public void Media_detecta_el_tipo_por_firma_binaria(byte[] cabecera, string? esperado) =>
        Assert.Equal(esperado, MediaController.DetectarExtension(cabecera));
}
