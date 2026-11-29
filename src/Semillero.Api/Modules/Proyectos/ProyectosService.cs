using Microsoft.EntityFrameworkCore;
using Semillero.Api.Common;
using Semillero.Api.Common.Audit;
using Semillero.Api.Common.Errors;
using Semillero.Api.Data;
using Semillero.Api.Domain;
using Semillero.Api.Domain.Entities;
using Semillero.Api.Domain.Rules;

namespace Semillero.Api.Modules.Proyectos;

public class ProyectosService(AppDbContext db, AuditService audit)
{
    // ---------- Lecturas ----------

    public async Task<PagedResult<ProyectoPublicoDto>> ListarPublicoAsync(
        int? tipoRealidadId, int? motorId, int? dispositivoId, EstadoDesarrollo? estadoDesarrollo,
        int? areaTematicaId, int? miembroId, string? q, int page, int pageSize)
    {
        var query = db.Proyectos.Where(p => p.EstadoEditorial == EstadoEditorial.PUBLICADO);

        if (tipoRealidadId is not null) query = query.Where(p => db.ProyectoCatalogos.Any(pc => pc.ProyectoId == p.Id && pc.CatalogoItemId == tipoRealidadId));
        if (motorId is not null) query = query.Where(p => db.ProyectoCatalogos.Any(pc => pc.ProyectoId == p.Id && pc.CatalogoItemId == motorId));
        if (dispositivoId is not null) query = query.Where(p => db.ProyectoCatalogos.Any(pc => pc.ProyectoId == p.Id && pc.CatalogoItemId == dispositivoId));
        if (estadoDesarrollo is not null) query = query.Where(p => p.EstadoDesarrollo == estadoDesarrollo);
        if (areaTematicaId is not null) query = query.Where(p => p.AreaTematicaId == areaTematicaId);
        if (miembroId is not null) query = query.Where(p => db.ProyectoMiembros.Any(pm => pm.ProyectoId == p.Id && pm.MiembroId == miembroId) || p.LiderId == miembroId);
        if (!string.IsNullOrWhiteSpace(q))
        {
            var termino = q.Trim().ToLower();
            query = query.Where(p => p.Titulo.ToLower().Contains(termino) || (p.Resumen != null && p.Resumen.ToLower().Contains(termino)));
        }

        var ids = await query.OrderBy(p => p.Orden).ThenByDescending(p => p.Destacado).ThenBy(p => p.Titulo)
            .Select(p => p.Id).ToPagedResultAsync(page, pageSize);

        var items = new List<ProyectoPublicoDto>();
        foreach (var id in ids.Items) items.Add(await ArmarDtoAsync(id));
        return new PagedResult<ProyectoPublicoDto> { Items = items, Total = ids.Total, Page = ids.Page, PageSize = ids.PageSize };
    }

    public async Task<ProyectoPublicoDto> ObtenerPublicoPorSlugAsync(string slug)
    {
        var p = await db.Proyectos.IgnoreQueryFilters()
            .Where(x => x.Slug == slug && (x.EstadoEditorial == EstadoEditorial.PUBLICADO || x.EstadoEditorial == EstadoEditorial.ARCHIVADO) && x.EliminadoEn == null)
            .FirstOrDefaultAsync() ?? throw new NotFoundException("Proyecto no encontrado.");
        return await ArmarDtoAsync(p.Id);
    }

    public async Task<ProyectoAdminDto> ObtenerAdminAsync(int id)
    {
        var p = await db.Proyectos.FindAsync(id) ?? throw new NotFoundException("Proyecto no encontrado.");
        var catalogo = await (
            from pc in db.ProyectoCatalogos
            join c in db.CatalogoItems on pc.CatalogoItemId equals c.Id
            where pc.ProyectoId == id
            select new { c.Id, c.Tipo }).ToListAsync();
        var lider = await db.Miembros.IgnoreQueryFilters().Where(m => m.Id == p.LiderId)
            .Select(m => m.Nombres + " " + m.Apellidos).FirstOrDefaultAsync();

        return new ProyectoAdminDto(await ArmarDtoAsync(id), p.EstadoEditorial, p.LiderId, p.ComentarioRechazo, p.SoloLectura,
            p.AreaTematicaId,
            catalogo.Where(c => c.Tipo == TipoCatalogo.TIPO_REALIDAD).Select(c => c.Id).ToList(),
            catalogo.Where(c => c.Tipo == TipoCatalogo.MOTOR).Select(c => c.Id).ToList(),
            catalogo.Where(c => c.Tipo == TipoCatalogo.DISPOSITIVO).Select(c => c.Id).ToList(),
            lider);
    }

    /// <summary>Vista de administración: todos los proyectos no eliminados, en el orden del catálogo.</summary>
    public async Task<List<ProyectoAdminDto>> ListarTodosAdminAsync(EstadoEditorial? estado)
    {
        var query = db.Proyectos.AsQueryable();
        if (estado is not null) query = query.Where(p => p.EstadoEditorial == estado);
        var ids = await query.OrderBy(p => p.Orden).ThenBy(p => p.Titulo).Select(p => p.Id).ToListAsync();
        var result = new List<ProyectoAdminDto>();
        foreach (var id in ids) result.Add(await ObtenerAdminAsync(id));
        return result;
    }

    public async Task<List<ProyectoAdminDto>> ListarMisProyectosAsync(int miembroId, EstadoEditorial? estado)
    {
        var query = db.Proyectos.Where(p =>
            p.LiderId == miembroId || db.ProyectoMiembros.Any(pm => pm.ProyectoId == p.Id && pm.MiembroId == miembroId));
        if (estado is not null) query = query.Where(p => p.EstadoEditorial == estado);

        var ids = await query.OrderBy(p => p.Orden).ThenBy(p => p.Titulo).Select(p => p.Id).ToListAsync();
        var result = new List<ProyectoAdminDto>();
        foreach (var id in ids) result.Add(await ObtenerAdminAsync(id));
        return result;
    }

    public async Task<List<ProyectoAdminDto>> ListarModeracionAsync()
    {
        var ids = await db.Proyectos.Where(p => p.EstadoEditorial == EstadoEditorial.EN_REVISION).Select(p => p.Id).ToListAsync();
        var result = new List<ProyectoAdminDto>();
        foreach (var id in ids) result.Add(await ObtenerAdminAsync(id));
        return result;
    }

    private async Task<ProyectoPublicoDto> ArmarDtoAsync(int proyectoId)
    {
        var p = await db.Proyectos.IgnoreQueryFilters().FirstAsync(x => x.Id == proyectoId);
        var catalogoIds = await db.ProyectoCatalogos.Where(pc => pc.ProyectoId == proyectoId).Select(pc => pc.CatalogoItemId).ToListAsync();
        var catalogoItems = await db.CatalogoItems.Where(c => catalogoIds.Contains(c.Id)).ToListAsync();
        var area = p.AreaTematicaId is null ? null : (await db.CatalogoItems.FindAsync(p.AreaTematicaId))?.Nombre;

        var equipo = await (
            from pm in db.ProyectoMiembros
            join m in db.Miembros.IgnoreQueryFilters() on pm.MiembroId equals m.Id
            join rt in db.CatalogoItems on pm.RolTecnicoId equals rt.Id
            where pm.ProyectoId == proyectoId && pm.FechaHasta == null
            select new MiembroEquipoDto(m.Id, m.Nombres + " " + m.Apellidos, rt.Nombre)
        ).ToListAsync();

        var galeria = await db.ProyectoImagenes.Where(i => i.ProyectoId == proyectoId).OrderBy(i => i.Orden)
            .Select(i => new ImagenDto(i.Id, i.Url, i.Descripcion)).ToListAsync();
        var caracteristicas = (p.Caracteristicas ?? "")
            .Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).ToList();

        return new ProyectoPublicoDto(
            p.Id, p.Titulo, p.Slug, p.Resumen, p.Descripcion, p.EstadoDesarrollo, p.UrlGithub, p.Destacado, area,
            catalogoItems.Where(c => c.Tipo == TipoCatalogo.TIPO_REALIDAD).Select(c => c.Nombre).ToList(),
            catalogoItems.Where(c => c.Tipo == TipoCatalogo.MOTOR).Select(c => c.Nombre).ToList(),
            catalogoItems.Where(c => c.Tipo == TipoCatalogo.DISPOSITIVO).Select(c => c.Nombre).ToList(),
            equipo, p.EstadoEditorial == EstadoEditorial.ARCHIVADO,
            p.FechaInicio, p.FechaFin, p.ImagenPortadaUrl, p.UrlManual, p.PublicoObjetivo, caracteristicas, p.Orden, galeria);
    }

    // ---------- Escrituras ----------

    public async Task<ProyectoAdminDto> CrearAsync(int liderId, CrearProyectoRequest request)
    {
        ValidarTitulo(request.Titulo);
        var slug = await SlugUnicoAsync(request.Titulo);
        var siguienteOrden = (await db.Proyectos.IgnoreQueryFilters().MaxAsync(x => (int?)x.Orden) ?? 0) + 1;
        var p = new Proyecto
        {
            Titulo = request.Titulo, Slug = slug, Resumen = request.Resumen, Descripcion = request.Descripcion,
            FechaInicio = request.FechaInicio, FechaFin = request.FechaFin, EstadoDesarrollo = request.EstadoDesarrollo,
            AreaTematicaId = request.AreaTematicaId, LiderId = liderId, Orden = siguienteOrden
        };
        db.Proyectos.Add(p);
        await db.SaveChangesAsync();
        await audit.RegistrarAsync("CREAR", "Proyecto", p.Id.ToString(), despues: new { p.Titulo });
        return await ObtenerAdminAsync(p.Id);
    }

    public async Task ActualizarAsync(int id, int miembroActualId, bool esCoordinador, ActualizarProyectoRequest request)
    {
        var p = await CargarConPermisoDeEdicionAsync(id, miembroActualId, esCoordinador);

        ValidarTitulo(request.Titulo);
        if (!string.IsNullOrWhiteSpace(request.UrlGithub) && !GithubUrlRule.EsValida(request.UrlGithub))
            throw new DomainException("urlGithub", GithubUrlRule.MensajeError);
        ValidarMedia("imagenPortadaUrl", request.ImagenPortadaUrl);
        ValidarMedia("urlManual", request.UrlManual);
        foreach (var img in request.Galeria ?? []) ValidarMedia("galeria", img.Url);
        if (request.FechaInicio is not null && request.FechaFin is not null && request.FechaFin < request.FechaInicio)
            throw new DomainException("fechaFin", "La fecha de finalización no puede ser anterior a la de inicio.");

        var eraPublicado = p.EstadoEditorial == EstadoEditorial.PUBLICADO;
        var githubAnterior = p.UrlGithub;

        p.Titulo = request.Titulo;
        p.Resumen = request.Resumen;
        p.Descripcion = request.Descripcion;
        p.FechaInicio = request.FechaInicio;
        p.FechaFin = request.FechaFin;
        p.EstadoDesarrollo = request.EstadoDesarrollo;
        p.AreaTematicaId = request.AreaTematicaId;
        p.UrlGithub = NullSiVacio(request.UrlGithub);
        p.ImagenPortadaUrl = NullSiVacio(request.ImagenPortadaUrl);
        p.UrlManual = NullSiVacio(request.UrlManual);
        p.PublicoObjetivo = NullSiVacio(request.PublicoObjetivo);
        p.Caracteristicas = NullSiVacio(request.Caracteristicas);
        p.ModificadoEn = DateTime.UtcNow;

        if (request.Galeria is not null)
        {
            db.ProyectoImagenes.RemoveRange(await db.ProyectoImagenes.Where(i => i.ProyectoId == id).ToListAsync());
            db.ProyectoImagenes.AddRange(request.Galeria.Select((img, orden) => new ProyectoImagen
            {
                ProyectoId = id, Url = img.Url.Trim(), Descripcion = NullSiVacio(img.Descripcion), Orden = orden
            }));
        }

        var actuales = await db.ProyectoCatalogos.Where(pc => pc.ProyectoId == id).ToListAsync();
        db.ProyectoCatalogos.RemoveRange(actuales);
        var nuevosIds = request.TiposRealidadIds.Concat(request.MotoresIds).Concat(request.DispositivosIds).Distinct();
        db.ProyectoCatalogos.AddRange(nuevosIds.Select(cid => new ProyectoCatalogo { ProyectoId = id, CatalogoItemId = cid }));

        await db.SaveChangesAsync();

        // §8.3: editar campos críticos de un proyecto PUBLICADO genera auditoría.
        if (eraPublicado && githubAnterior != request.UrlGithub)
            await audit.RegistrarAsync("EDITAR_CAMPO_CRITICO", "Proyecto", id.ToString(),
                antes: new { urlGithub = githubAnterior }, despues: new { urlGithub = request.UrlGithub });
    }

    public async Task ActualizarEquipoAsync(int id, int miembroActualId, bool esCoordinador, ActualizarEquipoRequest request)
    {
        await CargarConPermisoDeEdicionAsync(id, miembroActualId, esCoordinador);

        var actuales = await db.ProyectoMiembros.Where(pm => pm.ProyectoId == id && pm.FechaHasta == null).ToListAsync();
        var nuevosIds = request.Equipo.Select(e => e.MiembroId).ToHashSet();

        // RN-04: nunca se borra físicamente; quien sale del equipo cierra FechaHasta.
        foreach (var actual in actuales.Where(a => !nuevosIds.Contains(a.MiembroId)))
            actual.FechaHasta = DateTime.UtcNow;

        foreach (var e in request.Equipo.Where(e => !actuales.Any(a => a.MiembroId == e.MiembroId)))
            db.ProyectoMiembros.Add(new ProyectoMiembro { ProyectoId = id, MiembroId = e.MiembroId, RolTecnicoId = e.RolTecnicoId });

        await db.SaveChangesAsync();
        await audit.RegistrarAsync("ACTUALIZAR_EQUIPO", "Proyecto", id.ToString());
    }

    public async Task ActualizarPresentacionAsync(int id, ActualizarPresentacionRequest request)
    {
        var p = await db.Proyectos.FindAsync(id) ?? throw new NotFoundException("Proyecto no encontrado.");
        if (request.Orden < 0) throw new DomainException("orden", "El orden debe ser un número mayor o igual a 0.");
        var antes = new { p.Destacado, p.Orden };
        p.Destacado = request.Destacado;
        p.Orden = request.Orden;
        await db.SaveChangesAsync();
        await audit.RegistrarAsync("ACTUALIZAR_PRESENTACION", "Proyecto", id.ToString(), antes: antes, despues: request);
    }

    /// <summary>Atajo del Coordinador: envía a revisión y aprueba en un solo paso, respetando
    /// las mismas reglas (ficha técnica completa, máquina de estados).</summary>
    public async Task PublicarAsync(int id, int miembroActualId)
    {
        var p = await db.Proyectos.FindAsync(id) ?? throw new NotFoundException("Proyecto no encontrado.");
        if (p.EstadoEditorial == EstadoEditorial.PUBLICADO) return;
        if (p.EstadoEditorial == EstadoEditorial.BORRADOR)
            await EjecutarTransicionAsync(id, AccionEditorial.ENVIAR_REVISION, miembroActualId, true, soloLiderOCoordinador: false);
        if (p.EstadoEditorial == EstadoEditorial.ARCHIVADO)
            await EjecutarTransicionAsync(id, AccionEditorial.DESARCHIVAR, miembroActualId, true, soloLiderOCoordinador: false);
        else
            await EjecutarTransicionAsync(id, AccionEditorial.APROBAR, miembroActualId, true, soloLiderOCoordinador: false);
    }

    /// <summary>Borrado lógico (EliminadoEn): el proyecto desaparece del portal y del panel,
    /// pero la fila y su auditoría se conservan.</summary>
    public async Task EliminarAsync(int id)
    {
        var p = await db.Proyectos.FindAsync(id) ?? throw new NotFoundException("Proyecto no encontrado.");
        p.EliminadoEn = DateTime.UtcNow;
        await db.SaveChangesAsync();
        await audit.RegistrarAsync("ELIMINAR", "Proyecto", id.ToString(), antes: new { p.Titulo, p.Slug });
    }

    public async Task CambiarLiderAsync(int id, CambiarLiderRequest request)
    {
        var p = await db.Proyectos.FindAsync(id) ?? throw new NotFoundException("Proyecto no encontrado.");
        var nuevoLider = await db.Miembros.FindAsync(request.MiembroId) ?? throw new NotFoundException("Miembro no encontrado.");
        if (nuevoLider.Estado != EstadoMiembro.ACTIVO)
            throw new DomainException("miembroId", "El nuevo líder debe ser un miembro ACTIVO.");

        p.LiderId = request.MiembroId;
        p.SoloLectura = false;
        await db.SaveChangesAsync();
        await audit.RegistrarAsync("CAMBIAR_LIDER", "Proyecto", id.ToString(), despues: new { liderId = request.MiembroId });
    }

    public async Task EnviarRevisionAsync(int id, int miembroActualId, bool esCoordinador) =>
        await EjecutarTransicionAsync(id, AccionEditorial.ENVIAR_REVISION, miembroActualId, esCoordinador, soloLiderOCoordinador: true);

    public async Task ArchivarAsync(int id, int miembroActualId, bool esCoordinador) =>
        await EjecutarTransicionAsync(id, AccionEditorial.ARCHIVAR, miembroActualId, esCoordinador, soloLiderOCoordinador: true);

    public async Task DesarchivarAsync(int id, int miembroActualId, bool esCoordinador) =>
        await EjecutarTransicionAsync(id, AccionEditorial.DESARCHIVAR, miembroActualId, esCoordinador, soloLiderOCoordinador: true);

    public async Task AprobarAsync(int id, bool esCoordinador)
    {
        if (!esCoordinador) throw new ForbiddenException("Solo el Docente Coordinador puede aprobar proyectos.");
        await EjecutarTransicionAsync(id, AccionEditorial.APROBAR, 0, true, soloLiderOCoordinador: false);
    }

    public async Task RechazarAsync(int id, bool esCoordinador, RechazarProyectoRequest request)
    {
        if (!esCoordinador) throw new ForbiddenException("Solo el Docente Coordinador puede rechazar proyectos.");
        if (string.IsNullOrWhiteSpace(request.Comentario))
            throw new DomainException("comentario", "El rechazo requiere un comentario de retroalimentación.");

        var p = await db.Proyectos.FindAsync(id) ?? throw new NotFoundException("Proyecto no encontrado.");
        p.EstadoEditorial = TransicionEditorialRule.Aplicar(p.EstadoEditorial, AccionEditorial.RECHAZAR);
        p.ComentarioRechazo = request.Comentario;
        await db.SaveChangesAsync();
        await audit.RegistrarAsync("RECHAZAR", "Proyecto", id.ToString(), despues: new { request.Comentario });
    }

    private async Task EjecutarTransicionAsync(int id, AccionEditorial accion, int miembroActualId, bool esCoordinador, bool soloLiderOCoordinador)
    {
        var p = await db.Proyectos.FindAsync(id) ?? throw new NotFoundException("Proyecto no encontrado.");

        if (soloLiderOCoordinador && !esCoordinador && p.LiderId != miembroActualId)
            throw new ForbiddenException("Solo el líder del proyecto o el Docente Coordinador pueden ejecutar esta acción.");

        if (accion == AccionEditorial.ENVIAR_REVISION)
        {
            var tipos = await (
                from pc in db.ProyectoCatalogos
                join c in db.CatalogoItems on pc.CatalogoItemId equals c.Id
                where pc.ProyectoId == id
                select c.Tipo).ToListAsync();

            if (!FichaTecnicaRule.EstaCompleta(
                    tipos.Count(t => t == TipoCatalogo.TIPO_REALIDAD),
                    tipos.Count(t => t == TipoCatalogo.MOTOR),
                    tipos.Count(t => t == TipoCatalogo.DISPOSITIVO)))
                throw new DomainException("dispositivos", FichaTecnicaRule.MensajeError);
        }

        p.EstadoEditorial = TransicionEditorialRule.Aplicar(p.EstadoEditorial, accion);
        await db.SaveChangesAsync();
        await audit.RegistrarAsync(accion.ToString(), "Proyecto", id.ToString(), despues: new { estado = p.EstadoEditorial.ToString() });
    }

    private async Task<Proyecto> CargarConPermisoDeEdicionAsync(int id, int miembroActualId, bool esCoordinador)
    {
        var p = await db.Proyectos.FindAsync(id) ?? throw new NotFoundException("Proyecto no encontrado.");
        var esColaborador = await db.ProyectoMiembros.AnyAsync(pm => pm.ProyectoId == id && pm.MiembroId == miembroActualId && pm.FechaHasta == null);

        if (!esCoordinador && p.LiderId != miembroActualId && !esColaborador)
            throw new ForbiddenException("No tienes permiso para editar este proyecto.");

        if (p.SoloLectura && !esCoordinador)
            throw new ConflictException("El proyecto está en solo lectura: su líder no está ACTIVO. Contacta al Docente Coordinador.");

        return p;
    }

    private static void ValidarTitulo(string? titulo)
    {
        if (string.IsNullOrWhiteSpace(titulo) || SlugRule.Generar(titulo).Length == 0)
            throw new DomainException("titulo", "El título del proyecto es obligatorio.");
        if (titulo.Length > 200)
            throw new DomainException("titulo", "El título no puede superar los 200 caracteres.");
    }

    private static void ValidarMedia(string campo, string? url)
    {
        if (!string.IsNullOrWhiteSpace(url) && !MediaUrlRule.EsValida(url.Trim()))
            throw new DomainException(campo, MediaUrlRule.MensajeError);
    }

    private static string? NullSiVacio(string? valor) => string.IsNullOrWhiteSpace(valor) ? null : valor.Trim();

    private async Task<string> SlugUnicoAsync(string titulo)
    {
        var baseSlug = SlugRule.Generar(titulo);
        var slug = baseSlug;
        var i = 2;
        while (await db.Proyectos.IgnoreQueryFilters().AnyAsync(p => p.Slug == slug))
            slug = $"{baseSlug}-{i++}";
        return slug;
    }
}
