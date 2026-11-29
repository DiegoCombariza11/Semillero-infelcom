using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.Extensions.DependencyInjection;
using Semillero.Api.Data;
using Semillero.Api.Modules.Proyectos;
using Semillero.Api.Common;

namespace Semillero.Tests;

public class ProyectosApiTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private static readonly string[] ProyectosSemilleroSlugs =
        ["mosasaurus-vr-uptc", "dinosaur-island-vr", "spaceapp-vr-uptc", "analitica-de-datos-vr-uptc"];

    private async Task<PagedResult<ProyectoPublicoDto>> ListarAsync(string query = "")
    {
        var client = await factory.ClientAsync();
        return (await client.GetFromJsonAsync<PagedResult<ProyectoPublicoDto>>($"/api/v1/proyectos{query}", ApiFactory.Json))!;
    }

    private static object Actualizacion(string titulo, string? portada = null, object[]? galeria = null,
        int[]? tipos = null, int[]? motores = null, int[]? dispositivos = null) => new
    {
        titulo, resumen = "Resumen de prueba", descripcion = "Descripción.", fechaInicio = (string?)null, fechaFin = (string?)null,
        estadoDesarrollo = "EN_DESARROLLO", areaTematicaId = (int?)null, urlGithub = (string?)null,
        tiposRealidadIds = tipos ?? [1], motoresIds = motores ?? [5], dispositivosIds = dispositivos ?? [9],
        imagenPortadaUrl = portada, urlManual = "/assets/manual.pdf", publicoObjetivo = "Estudiantes",
        caracteristicas = "Uno\nDos\n\n", galeria
    };

    private async Task<int> CrearAsync(HttpClient client, string titulo)
    {
        var response = await client.PostAsJsonAsync("/api/v1/proyectos",
            new { titulo, resumen = "r", descripcion = "d", estadoDesarrollo = "FORMULACION" });
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<ProyectoAdminDto>(ApiFactory.Json))!.Publico.Id;
    }

    [Fact]
    public async Task Catalogo_publico_muestra_primero_los_proyectos_del_semillero_en_orden()
    {
        var result = await ListarAsync();

        Assert.Equal(ProyectosSemilleroSlugs, result.Items.Take(4).Select(p => p.Slug));
        Assert.All(result.Items.Take(4), p =>
        {
            Assert.StartsWith($"/assets/proyectos/{p.Slug}/", p.ImagenPortadaUrl);
            Assert.Equal($"/assets/proyectos/{p.Slug}/manual.pdf", p.UrlManual);
            Assert.NotEmpty(p.Galeria);
            Assert.NotEmpty(p.Caracteristicas);
            Assert.Contains("Unity", p.Motores);
            Assert.Contains("VR", p.TiposRealidad);
        });
        Assert.Equal(result.Items.Select(p => p.Orden).OrderBy(o => o), result.Items.Select(p => p.Orden));
    }

    [Fact]
    public async Task Detalle_de_Dinosaur_Island_incluye_galeria_y_dispositivos()
    {
        var client = await factory.ClientAsync();
        var p = (await client.GetFromJsonAsync<ProyectoPublicoDto>("/api/v1/proyectos/dinosaur-island-vr", ApiFactory.Json))!;

        Assert.Equal("Dinosaur Island VR", p.Titulo);
        Assert.Equal(["Meta Quest 2", "Meta Quest 3", "Meta Quest 3S"], p.Dispositivos.Order());
        Assert.Equal(3, p.Galeria.Count);
        Assert.All(p.Galeria, g => Assert.False(string.IsNullOrWhiteSpace(g.Descripcion)));
        Assert.Contains("Triceratops", p.Descripcion);
        Assert.Equal("Patrimonio", p.AreaTematica);
    }

    [Fact]
    public async Task Busqueda_no_distingue_mayusculas()
    {
        var result = await ListarAsync("?q=MOSA");
        Assert.Equal(["mosasaurus-vr-uptc"], result.Items.Select(p => p.Slug));
    }

    [Fact]
    public async Task Filtros_combinables_siguen_funcionando_CA03()
    {
        var result = await ListarAsync("?motor=5&dispositivo=9");
        var slugs = result.Items.Select(p => p.Slug).ToList();

        Assert.Contains("museo-vr", slugs);
        Assert.DoesNotContain("anatomia-ar", slugs);
        Assert.DoesNotContain("ciudad-xr", slugs);
    }

    [Fact]
    public async Task Listado_admin_exige_rol_coordinador()
    {
        var anonimo = await factory.ClientAsync();
        var ana = await factory.ClientAsync(ApiFactory.Ana);
        var coordinador = await factory.ClientAsync(ApiFactory.Coordinador);

        Assert.Equal(HttpStatusCode.Unauthorized, (await anonimo.GetAsync("/api/v1/admin/proyectos")).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await ana.GetAsync("/api/v1/admin/proyectos")).StatusCode);

        var todos = await coordinador.GetFromJsonAsync<List<ProyectoAdminDto>>("/api/v1/admin/proyectos", ApiFactory.Json);
        Assert.Contains(todos!, p => p.EstadoEditorial == Semillero.Api.Domain.EstadoEditorial.BORRADOR);
        Assert.All(todos!, p => Assert.False(string.IsNullOrEmpty(p.LiderNombre)));
    }

    [Fact]
    public async Task Coordinador_crea_edita_galeria_y_publica_un_proyecto()
    {
        var client = await factory.ClientAsync(ApiFactory.Coordinador);
        var id = await CrearAsync(client, "Realidad Mixta en el Aula");

        var galeria = new object[]
        {
            new { url = "/uploads/b.jpg", descripcion = "Segunda" },
            new { url = "/uploads/a.jpg", descripcion = "Primera" }
        };
        var put = await client.PutAsJsonAsync($"/api/v1/proyectos/{id}", Actualizacion("Realidad Mixta en el Aula", "/uploads/portada.jpg", galeria));
        Assert.Equal(HttpStatusCode.NoContent, put.StatusCode);

        Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync("/api/v1/proyectos/realidad-mixta-en-el-aula")).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await client.PostAsync($"/api/v1/admin/proyectos/{id}/publicar", null)).StatusCode);

        var publico = (await client.GetFromJsonAsync<ProyectoPublicoDto>("/api/v1/proyectos/realidad-mixta-en-el-aula", ApiFactory.Json))!;
        Assert.Equal("/uploads/portada.jpg", publico.ImagenPortadaUrl);
        Assert.Equal(["Segunda", "Primera"], publico.Galeria.Select(g => g.Descripcion));
        Assert.Equal(["Uno", "Dos"], publico.Caracteristicas);
        Assert.Equal("Estudiantes", publico.PublicoObjetivo);

        // Publicar dos veces es idempotente; aprobar algo ya publicado es un conflicto, no un 500.
        Assert.Equal(HttpStatusCode.NoContent, (await client.PostAsync($"/api/v1/admin/proyectos/{id}/publicar", null)).StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, (await client.PostAsync($"/api/v1/proyectos/{id}/aprobar", null)).StatusCode);

        // Un PUT sin galería (clientes antiguos) no borra la existente.
        var sinGaleria = await client.PutAsJsonAsync($"/api/v1/proyectos/{id}", Actualizacion("Realidad Mixta en el Aula", "/uploads/portada.jpg"));
        Assert.Equal(HttpStatusCode.NoContent, sinGaleria.StatusCode);
        publico = (await client.GetFromJsonAsync<ProyectoPublicoDto>("/api/v1/proyectos/realidad-mixta-en-el-aula", ApiFactory.Json))!;
        Assert.Equal(2, publico.Galeria.Count);
    }

    [Fact]
    public async Task Rechaza_urls_de_multimedia_peligrosas_y_titulos_vacios()
    {
        var client = await factory.ClientAsync(ApiFactory.Coordinador);
        var id = await CrearAsync(client, "Proyecto con validaciones");

        var portada = await client.PutAsJsonAsync($"/api/v1/proyectos/{id}", Actualizacion("Proyecto con validaciones", "javascript:alert(1)"));
        Assert.Equal(HttpStatusCode.BadRequest, portada.StatusCode);
        Assert.Contains("imagenPortadaUrl", await portada.Content.ReadAsStringAsync());

        var galeria = await client.PutAsJsonAsync($"/api/v1/proyectos/{id}",
            Actualizacion("Proyecto con validaciones", galeria: [new { url = "//evil.com/x.jpg", descripcion = "x" }]));
        Assert.Equal(HttpStatusCode.BadRequest, galeria.StatusCode);

        var titulo = await client.PostAsJsonAsync("/api/v1/proyectos", new { titulo = "   ", estadoDesarrollo = "FORMULACION" });
        Assert.Equal(HttpStatusCode.BadRequest, titulo.StatusCode);
    }

    [Fact]
    public async Task Publicar_sin_ficha_tecnica_completa_falla()
    {
        var client = await factory.ClientAsync(ApiFactory.Coordinador);
        var id = await CrearAsync(client, "Proyecto sin dispositivo");
        await client.PutAsJsonAsync($"/api/v1/proyectos/{id}", Actualizacion("Proyecto sin dispositivo", dispositivos: []));

        var response = await client.PostAsync($"/api/v1/admin/proyectos/{id}/publicar", null);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Presentacion_controla_orden_y_destacado_del_catalogo()
    {
        var client = await factory.ClientAsync(ApiFactory.Coordinador);
        var analitica = (await ListarAsync("?q=anal")).Items.Single();

        var put = await client.PutAsJsonAsync($"/api/v1/admin/proyectos/{analitica.Id}/presentacion", new { destacado = true, orden = 0 });
        Assert.Equal(HttpStatusCode.NoContent, put.StatusCode);

        var primero = (await ListarAsync()).Items.First();
        Assert.Equal(analitica.Id, primero.Id);
        Assert.True(primero.Destacado);

        var invalido = await client.PutAsJsonAsync($"/api/v1/admin/proyectos/{analitica.Id}/presentacion", new { destacado = true, orden = -1 });
        Assert.Equal(HttpStatusCode.BadRequest, invalido.StatusCode);

        await client.PutAsJsonAsync($"/api/v1/admin/proyectos/{analitica.Id}/presentacion", new { destacado = false, orden = 4 });
    }

    [Fact]
    public async Task Eliminar_saca_el_proyecto_del_portal()
    {
        var client = await factory.ClientAsync(ApiFactory.Coordinador);
        var id = await CrearAsync(client, "Proyecto temporal");
        await client.PutAsJsonAsync($"/api/v1/proyectos/{id}", Actualizacion("Proyecto temporal"));
        await client.PostAsync($"/api/v1/admin/proyectos/{id}/publicar", null);

        Assert.Equal(HttpStatusCode.NoContent, (await client.DeleteAsync($"/api/v1/admin/proyectos/{id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync("/api/v1/proyectos/proyecto-temporal")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync($"/api/v1/admin/proyectos/{id}")).StatusCode);
    }

    [Fact]
    public async Task Integrante_solo_edita_sus_proyectos()
    {
        var ana = await factory.ClientAsync(ApiFactory.Ana);
        var mios = (await ana.GetFromJsonAsync<List<ProyectoAdminDto>>("/api/v1/me/proyectos", ApiFactory.Json))!;
        var laboratorio = mios.Single(p => p.Publico.Slug == "laboratorio-quimico-ar");

        var propio = await ana.PutAsJsonAsync($"/api/v1/proyectos/{laboratorio.Publico.Id}",
            Actualizacion("Laboratorio Químico AR", tipos: [2], motores: [5], dispositivos: [10]));
        Assert.Equal(HttpStatusCode.NoContent, propio.StatusCode);

        var mosasaurus = (await ListarAsync("?q=mosasaurus")).Items.Single();
        var ajeno = await ana.PutAsJsonAsync($"/api/v1/proyectos/{mosasaurus.Id}", Actualizacion("Hackeado"));
        Assert.Equal(HttpStatusCode.Forbidden, ajeno.StatusCode);

        Assert.Equal(HttpStatusCode.Forbidden, (await ana.PostAsync($"/api/v1/admin/proyectos/{mosasaurus.Id}/publicar", null)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await ana.DeleteAsync($"/api/v1/admin/proyectos/{mosasaurus.Id}")).StatusCode);
    }

    [Fact]
    public void Carga_de_proyectos_del_semillero_es_idempotente()
    {
        using var scope = factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var antes = db.Proyectos.Count();
        var catalogosAntes = db.CatalogoItems.Count();

        ProyectosSemillero.Asegurar(db);

        Assert.Equal(antes, db.Proyectos.Count());
        Assert.Equal(catalogosAntes, db.CatalogoItems.Count());
    }
}

public class MediaApiTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private static readonly byte[] Png =
        Convert.FromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=");

    private static MultipartFormDataContent Archivo(byte[] contenido, string nombre, string tipo)
    {
        var file = new ByteArrayContent(contenido);
        file.Headers.ContentType = new MediaTypeHeaderValue(tipo);
        return new MultipartFormDataContent { { file, "archivo", nombre } };
    }

    [Fact]
    public async Task Sube_una_imagen_y_la_sirve_con_nosniff()
    {
        var client = await factory.ClientAsync(ApiFactory.Coordinador);
        var response = await client.PostAsync("/api/v1/media", Archivo(Png, "foto.png", "image/png"));
        response.EnsureSuccessStatusCode();
        var url = (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("url").GetString()!;

        Assert.Matches("^/uploads/[0-9a-f]{32}\\.png$", url);
        var archivo = await client.GetAsync(url);
        Assert.Equal(HttpStatusCode.OK, archivo.StatusCode);
        Assert.Equal("image/png", archivo.Content.Headers.ContentType?.MediaType);
        Assert.Equal("nosniff", archivo.Headers.GetValues("X-Content-Type-Options").Single());
        Assert.Equal(Png, await archivo.Content.ReadAsByteArrayAsync());
    }

    [Fact]
    public async Task Rechaza_archivos_que_no_son_imagen_o_pdf_aunque_finjan_serlo()
    {
        var client = await factory.ClientAsync(ApiFactory.Coordinador);
        var html = "<script>alert(1)</script>"u8.ToArray();
        var response = await client.PostAsync("/api/v1/media", Archivo(html, "foto.jpg", "image/jpeg"));
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Rechaza_imagenes_de_mas_de_5_MB()
    {
        var client = await factory.ClientAsync(ApiFactory.Coordinador);
        var grande = new byte[5 * 1024 * 1024 + 1];
        Png.CopyTo(grande, 0);
        var response = await client.PostAsync("/api/v1/media", Archivo(grande, "grande.png", "image/png"));
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Subir_requiere_sesion()
    {
        var client = await factory.ClientAsync();
        var response = await client.PostAsync("/api/v1/media", Archivo(Png, "foto.png", "image/png"));
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }
}

public class CorsTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    [Theory]
    [InlineData("http://localhost:5173", true)]
    [InlineData("http://127.0.0.1:46127", true)]
    [InlineData("https://semillero-infelcom-dev-web.onrender.com", true)]
    [InlineData("https://sitio-malicioso.com", false)]
    public async Task Acepta_origenes_locales_en_desarrollo_y_rechaza_desconocidos(string origen, bool permitido)
    {
        var client = factory.CreateClient();
        var request = new HttpRequestMessage(HttpMethod.Get, "/api/v1/proyectos");
        request.Headers.Add("Origin", origen);

        var response = await client.SendAsync(request);

        Assert.Equal(permitido, response.Headers.TryGetValues("Access-Control-Allow-Origin", out var valores) && valores.Single() == origen);
    }
}
