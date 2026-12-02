using System.Net;
using System.Net.Http.Json;
using Microsoft.Extensions.DependencyInjection;
using Semillero.Api.Common;
using Semillero.Api.Modules.Miembros;

namespace Semillero.Tests;

public class MiembrosAdminApiTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private static object NuevoMiembro(string nombres = "Nuevo", string apellidos = "Investigador",
        string correo = "nuevo.investigador@uptc.edu.co", string vinculacion = "ESTUDIANTE_PREGRADO",
        string? programa = "Ingeniería de Sistemas", string? bio = "Bio de prueba.",
        string? foto = null, bool mostrarCorreo = true) => new
    {
        nombres, apellidos, correoInstitucional = correo, tipoVinculacion = vinculacion,
        programaAcademico = programa, bio, foto, mostrarCorreo
    };

    private async Task<MiembroAdminDto> BuscarAdminAsync(HttpClient client, string slug, bool eliminados = false)
    {
        var lista = (await client.GetFromJsonAsync<PagedResult<MiembroAdminDto>>(
            $"/api/v1/admin/miembros?incluirEliminados={eliminados.ToString().ToLower()}", ApiFactory.Json))!;
        return lista.Items.Single(m => m.Slug == slug);
    }

    [Fact]
    public async Task Coordinador_crea_edita_y_ve_al_miembro_en_el_portal()
    {
        var client = await factory.ClientAsync(ApiFactory.Coordinador);

        var crear = await client.PostAsJsonAsync("/api/v1/admin/miembros", NuevoMiembro());
        Assert.Equal(HttpStatusCode.Created, crear.StatusCode);
        var dto = (await crear.Content.ReadFromJsonAsync<MiembroAdminDto>(ApiFactory.Json))!;
        Assert.Equal("nuevo-investigador", dto.Slug);
        Assert.False(dto.Eliminado);

        var publicos = (await client.GetFromJsonAsync<PagedResult<MiembroPublicoDto>>("/api/v1/miembros?pageSize=50", ApiFactory.Json))!;
        Assert.Contains(publicos.Items, m => m.Slug == "nuevo-investigador");

        // La edición cambia campos pero el slug queda estable.
        var put = await client.PutAsJsonAsync($"/api/v1/admin/miembros/{dto.Id}",
            NuevoMiembro(nombres: "Renombrado", bio: null, foto: "/uploads/foto.jpg"));
        Assert.Equal(HttpStatusCode.NoContent, put.StatusCode);
        var editado = await BuscarAdminAsync(client, "nuevo-investigador");
        Assert.Equal("Renombrado", editado.Nombres);
        Assert.Equal("/uploads/foto.jpg", editado.Foto);
        Assert.Null(editado.Bio);
    }

    [Fact]
    public async Task Dos_miembros_con_el_mismo_nombre_tienen_slugs_distintos()
    {
        var client = await factory.ClientAsync(ApiFactory.Coordinador);

        var primero = (await (await client.PostAsJsonAsync("/api/v1/admin/miembros",
            NuevoMiembro(nombres: "María", apellidos: "Duplicada", correo: "maria1@uptc.edu.co")))
            .Content.ReadFromJsonAsync<MiembroAdminDto>(ApiFactory.Json))!;
        var segundo = (await (await client.PostAsJsonAsync("/api/v1/admin/miembros",
            NuevoMiembro(nombres: "María", apellidos: "Duplicada", correo: "maria2@uptc.edu.co")))
            .Content.ReadFromJsonAsync<MiembroAdminDto>(ApiFactory.Json))!;

        Assert.Equal("maria-duplicada", primero.Slug);
        Assert.Equal("maria-duplicada-2", segundo.Slug);
    }

    [Fact]
    public async Task Eliminar_y_restaurar_un_miembro()
    {
        var client = await factory.ClientAsync(ApiFactory.Coordinador);
        var egresado = await BuscarAdminAsync(client, "egresado-ejemplo");

        Assert.Equal(HttpStatusCode.NoContent, (await client.DeleteAsync($"/api/v1/admin/miembros/{egresado.Id}")).StatusCode);

        var publicos = (await client.GetFromJsonAsync<PagedResult<MiembroPublicoDto>>("/api/v1/miembros?pageSize=50", ApiFactory.Json))!;
        Assert.DoesNotContain(publicos.Items, m => m.Slug == "egresado-ejemplo");

        var activos = (await client.GetFromJsonAsync<PagedResult<MiembroAdminDto>>("/api/v1/admin/miembros", ApiFactory.Json))!;
        Assert.DoesNotContain(activos.Items, m => m.Slug == "egresado-ejemplo");

        var conEliminados = (await client.GetFromJsonAsync<PagedResult<MiembroAdminDto>>(
            "/api/v1/admin/miembros?incluirEliminados=true", ApiFactory.Json))!;
        Assert.True(conEliminados.Items.Single(m => m.Slug == "egresado-ejemplo").Eliminado);

        Assert.Equal(HttpStatusCode.NoContent, (await client.PostAsync($"/api/v1/admin/miembros/{egresado.Id}/restaurar", null)).StatusCode);
        publicos = (await client.GetFromJsonAsync<PagedResult<MiembroPublicoDto>>("/api/v1/miembros?pageSize=50", ApiFactory.Json))!;
        Assert.Contains(publicos.Items, m => m.Slug == "egresado-ejemplo");
    }

    [Fact]
    public async Task El_JWT_de_un_miembro_eliminado_queda_revocado()
    {
        var client = await factory.ClientAsync(ApiFactory.Coordinador);
        var ana = await BuscarAdminAsync(client, "ana-gomez");
        var clienteAna = await factory.ClientAsync(ApiFactory.Ana);
        Assert.Equal(HttpStatusCode.OK, (await clienteAna.GetAsync("/api/v1/me/perfil")).StatusCode);

        // Ana lidera un proyecto: hay que reasignarlo al coordinador antes de eliminarla.
        var admin = (await client.GetFromJsonAsync<List<Semillero.Api.Modules.Proyectos.ProyectoAdminDto>>(
            "/api/v1/admin/proyectos", ApiFactory.Json))!;
        var lab = admin.Single(p => p.Publico.Slug == "laboratorio-quimico-ar");
        var coordinador = await BuscarAdminAsync(client, "coordinador-semillero");
        await client.PutAsJsonAsync($"/api/v1/proyectos/{lab.Publico.Id}/lider", new { miembroId = coordinador.Id });

        Assert.Equal(HttpStatusCode.NoContent, (await client.DeleteAsync($"/api/v1/admin/miembros/{ana.Id}")).StatusCode);
        // OnTokenValidated ya no la encuentra activa por el query filter de EliminadoEn.
        Assert.Equal(HttpStatusCode.Unauthorized, (await clienteAna.GetAsync("/api/v1/me/perfil")).StatusCode);

        await client.PostAsync($"/api/v1/admin/miembros/{ana.Id}/restaurar", null);
        await client.PutAsJsonAsync($"/api/v1/proyectos/{lab.Publico.Id}/lider", new { miembroId = ana.Id });
    }

    [Fact]
    public async Task Solo_el_coordinador_administra_miembros()
    {
        var anonimo = await factory.ClientAsync();
        var ana = await factory.ClientAsync(ApiFactory.Ana);
        var egresado = await BuscarAdminAsync(await factory.ClientAsync(ApiFactory.Coordinador), "egresado-ejemplo");

        Assert.Equal(HttpStatusCode.Unauthorized, (await anonimo.PostAsJsonAsync("/api/v1/admin/miembros", NuevoMiembro())).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await ana.PostAsJsonAsync("/api/v1/admin/miembros", NuevoMiembro())).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await ana.PutAsJsonAsync($"/api/v1/admin/miembros/{egresado.Id}", NuevoMiembro())).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await ana.DeleteAsync($"/api/v1/admin/miembros/{egresado.Id}")).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await ana.PostAsync($"/api/v1/admin/miembros/{egresado.Id}/restaurar", null)).StatusCode);
    }

    [Fact]
    public async Task Correo_duplicado_es_rechazado_incluso_contra_eliminados()
    {
        var client = await factory.ClientAsync(ApiFactory.Coordinador);

        // Contra un miembro activo.
        var activo = await client.PostAsJsonAsync("/api/v1/admin/miembros",
            NuevoMiembro(correo: "ana.gomez@uptc.edu.co"));
        Assert.Equal(HttpStatusCode.BadRequest, activo.StatusCode);

        // Contra un miembro eliminado: el mensaje sugiere restaurarlo.
        var dto = (await (await client.PostAsJsonAsync("/api/v1/admin/miembros",
            NuevoMiembro(correo: "por.borrar@uptc.edu.co"))).Content.ReadFromJsonAsync<MiembroAdminDto>(ApiFactory.Json))!;
        await client.DeleteAsync($"/api/v1/admin/miembros/{dto.Id}");

        var contraEliminado = await client.PostAsJsonAsync("/api/v1/admin/miembros",
            NuevoMiembro(correo: "por.borrar@uptc.edu.co"));
        Assert.Equal(HttpStatusCode.BadRequest, contraEliminado.StatusCode);
        Assert.Contains("restaúralo", await contraEliminado.Content.ReadAsStringAsync());

        // Restaurar cuando otro activo tomó el correo también es un 400. La API ya impide
        // producir esa colisión por endpoints, así que se siembra directo en la BD de test.
        using var scope = factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<Semillero.Api.Data.AppDbContext>();
        var borrado = new Semillero.Api.Domain.Entities.Miembro
        {
            Nombres = "Colision", Apellidos = "Borrada", Slug = "colision-borrada",
            CorreoInstitucional = "colision@uptc.edu.co",
            TipoVinculacion = Semillero.Api.Domain.TipoVinculacion.EGRESADO,
            FechaIngreso = new System.DateOnly(2021, 1, 1), EliminadoEn = System.DateTime.UtcNow
        };
        var ocupante = new Semillero.Api.Domain.Entities.Miembro
        {
            Nombres = "Colision", Apellidos = "Activa", Slug = "colision-activa",
            CorreoInstitucional = "colision@uptc.edu.co",
            TipoVinculacion = Semillero.Api.Domain.TipoVinculacion.ESTUDIANTE_PREGRADO,
            FechaIngreso = new System.DateOnly(2024, 1, 1)
        };
        db.Miembros.AddRange(borrado, ocupante);
        await db.SaveChangesAsync();

        var restaurar = await client.PostAsync($"/api/v1/admin/miembros/{borrado.Id}/restaurar", null);
        Assert.Equal(HttpStatusCode.BadRequest, restaurar.StatusCode);
    }

    [Fact]
    public async Task No_se_puede_eliminar_al_coordinador_ni_a_uno_mismo_ni_a_un_lider()
    {
        var client = await factory.ClientAsync(ApiFactory.Coordinador);
        var coordinador = await BuscarAdminAsync(client, "coordinador-semillero");
        var ana = await BuscarAdminAsync(client, "ana-gomez");

        // El coordinador es además quien llama: cubre "eliminar a sí mismo" y "eliminar al coordinador".
        var propio = await client.DeleteAsync($"/api/v1/admin/miembros/{coordinador.Id}");
        Assert.Equal(HttpStatusCode.BadRequest, propio.StatusCode);

        // Ana lidera un proyecto semilla (laboratorio-quimico-ar).
        var lider = await client.DeleteAsync($"/api/v1/admin/miembros/{ana.Id}");
        Assert.Equal(HttpStatusCode.BadRequest, lider.StatusCode);
        Assert.Contains("Lidera", await lider.Content.ReadAsStringAsync());
    }

    [Fact]
    public async Task Rechaza_fotos_que_no_son_rutas_locales()
    {
        var client = await factory.ClientAsync(ApiFactory.Coordinador);

        var js = await client.PostAsJsonAsync("/api/v1/admin/miembros",
            NuevoMiembro(correo: "foto.js@uptc.edu.co", foto: "javascript:alert(1)"));
        Assert.Equal(HttpStatusCode.BadRequest, js.StatusCode);
        Assert.Contains("foto", await js.Content.ReadAsStringAsync());

        var externa = await client.PostAsJsonAsync("/api/v1/admin/miembros",
            NuevoMiembro(correo: "foto.externa@uptc.edu.co", foto: "https://evil/x.png"));
        Assert.Equal(HttpStatusCode.BadRequest, externa.StatusCode);
    }

    [Fact]
    public async Task Validaciones_basicas_de_campos()
    {
        var client = await factory.ClientAsync(ApiFactory.Coordinador);

        var sinNombre = await client.PostAsJsonAsync("/api/v1/admin/miembros",
            NuevoMiembro(nombres: "  "));
        Assert.Equal(HttpStatusCode.BadRequest, sinNombre.StatusCode);

        var correoMalo = await client.PostAsJsonAsync("/api/v1/admin/miembros",
            NuevoMiembro(correo: "no-es-correo"));
        Assert.Equal(HttpStatusCode.BadRequest, correoMalo.StatusCode);
    }
}
