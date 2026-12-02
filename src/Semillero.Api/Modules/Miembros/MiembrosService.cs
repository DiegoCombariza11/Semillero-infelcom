using Microsoft.EntityFrameworkCore;
using Semillero.Api.Common.Audit;
using Semillero.Api.Common.Errors;
using Semillero.Api.Data;
using Semillero.Api.Domain;
using Semillero.Api.Domain.Entities;
using Semillero.Api.Domain.Rules;

namespace Semillero.Api.Modules.Miembros;

public class MiembrosService(AppDbContext db, AuditService audit)
{
    public static MiembroPublicoDto ADto(Miembro m) => new(
        m.Id, m.Nombres, m.Apellidos, m.Slug, m.TipoVinculacion, m.ProgramaAcademico, m.Bio, m.Foto,
        m.GithubUrl, m.OrcidUrl, m.PortafolioUrl, m.MostrarCorreo ? m.CorreoInstitucional : null);

    public async Task<MiembroDetalleDto> ObtenerPorSlugAsync(string slug)
    {
        var m = await db.Miembros.FirstOrDefaultAsync(x => x.Slug == slug)
            ?? throw new NotFoundException("Miembro no encontrado.");

        // RF-036/CA-04: historial completo, incluye proyectos ARCHIVADOS. Se consulta sin el
        // query filter de soft-delete de Proyecto porque solo interesan los publicados/archivados.
        var historial = await (
            from pm in db.ProyectoMiembros
            join p in db.Proyectos on pm.ProyectoId equals p.Id
            join rt in db.CatalogoItems on pm.RolTecnicoId equals rt.Id
            where pm.MiembroId == m.Id
                && (p.EstadoEditorial == EstadoEditorial.PUBLICADO || p.EstadoEditorial == EstadoEditorial.ARCHIVADO)
            select new HistorialProyectoDto(p.Titulo, p.Slug, rt.Nombre, p.EstadoEditorial == EstadoEditorial.ARCHIVADO)
        ).ToListAsync();

        return new MiembroDetalleDto(ADto(m), historial);
    }

    public async Task CambiarEstadoAsync(int id, CambiarEstadoMiembroRequest request)
    {
        var m = await db.Miembros.FindAsync(id) ?? throw new NotFoundException("Miembro no encontrado.");
        var estadoAnterior = m.Estado;
        m.Estado = request.Estado;

        // RF-038: el directorio público agrupa por tipo de vinculación; al egresar,
        // ese tipo pasa a EGRESADO para que aparezca en esa sección.
        if (request.Estado == EstadoMiembro.EGRESADO) m.TipoVinculacion = TipoVinculacion.EGRESADO;

        // RN-09: si deja de estar ACTIVO y lideraba proyectos, quedan en solo lectura.
        if (estadoAnterior == EstadoMiembro.ACTIVO && request.Estado != EstadoMiembro.ACTIVO)
        {
            var liderados = await db.Proyectos.Where(p => p.LiderId == id).ToListAsync();
            foreach (var p in liderados) p.SoloLectura = true;
        }

        await db.SaveChangesAsync();
        // RF-008: la invalidación de sesión activa es efectiva de inmediato porque el JWT
        // se revalida contra el estado del miembro en cada petición (ver Program.cs).
        await audit.RegistrarAsync("CAMBIO_ESTADO", "Miembro", id.ToString(),
            antes: new { estado = estadoAnterior.ToString() },
            despues: new { estado = request.Estado.ToString(), motivo = request.Motivo });
    }

    // --- Administración (coordinador) ---

    public static MiembroAdminDto AAdminDto(Miembro m) => new(
        m.Id, m.Nombres, m.Apellidos, m.Slug, m.CorreoInstitucional, m.TipoVinculacion, m.Estado,
        m.ProgramaAcademico, m.Bio, m.Foto, m.MostrarCorreo, m.EsCoordinador, m.EliminadoEn is not null);

    /// <summary>Normaliza y valida los campos editables; excluirId omite al propio miembro
    /// en la unicidad del correo al actualizar. Devuelve los valores ya limpios.</summary>
    private async Task<(string Nombres, string Apellidos, string Correo, string? Programa, string? Bio, string? Foto)>
        ValidarAsync(GuardarMiembroRequest r, int? excluirId)
    {
        var nombres = (r.Nombres ?? "").Trim();
        var apellidos = (r.Apellidos ?? "").Trim();
        var correo = (r.CorreoInstitucional ?? "").Trim().ToLowerInvariant();
        var programa = string.IsNullOrWhiteSpace(r.ProgramaAcademico) ? null : r.ProgramaAcademico.Trim();
        var bio = string.IsNullOrWhiteSpace(r.Bio) ? null : r.Bio.Trim();
        var foto = string.IsNullOrWhiteSpace(r.Foto) ? null : r.Foto.Trim();

        if (nombres.Length == 0) throw new DomainException("nombres", "Los nombres son obligatorios.");
        if (nombres.Length > 150) throw new DomainException("nombres", "Los nombres no pueden superar los 150 caracteres.");
        if (apellidos.Length == 0) throw new DomainException("apellidos", "Los apellidos son obligatorios.");
        if (apellidos.Length > 150) throw new DomainException("apellidos", "Los apellidos no pueden superar los 150 caracteres.");
        if (correo.Length == 0) throw new DomainException("correoInstitucional", "El correo institucional es obligatorio.");
        if (correo.Length > 150) throw new DomainException("correoInstitucional", "El correo institucional no puede superar los 150 caracteres.");
        try { _ = new System.Net.Mail.MailAddress(correo); }
        catch (FormatException) { throw new DomainException("correoInstitucional", "El correo institucional no es válido."); }
        if (programa?.Length > 150) throw new DomainException("programaAcademico", "El programa académico no puede superar los 150 caracteres.");
        if (bio?.Length > 2000) throw new DomainException("bio", "La bio no puede superar los 2000 caracteres.");
        // La foto solo admite rutas locales del propio portal (nada de esquemas ni URLs externas).
        if (foto is not null && (foto.StartsWith("//") || foto.Contains("://") ||
            !(foto.StartsWith("/uploads/") || foto.StartsWith("/assets/"))))
            throw new DomainException("foto", "La foto debe ser una ruta local que empiece por /uploads/ o /assets/.");

        // El correo es único sobre TODAS las filas, incluidas las eliminadas (RN: el soft
        // delete no libera el identificador porque el miembro puede restaurarse).
        var conCorreo = await db.Miembros.IgnoreQueryFilters()
            .FirstOrDefaultAsync(m => m.CorreoInstitucional == correo && m.Id != excluirId);
        if (conCorreo is not null)
            throw new DomainException("correoInstitucional", conCorreo.EliminadoEn is null
                ? "Ya existe un miembro con ese correo institucional."
                : "Ese correo pertenece a un miembro eliminado; restaúralo en lugar de crear uno nuevo.");

        return (nombres, apellidos, correo, programa, bio, foto);
    }

    public async Task<MiembroAdminDto> CrearAsync(GuardarMiembroRequest request)
    {
        var (nombres, apellidos, correo, programa, bio, foto) = await ValidarAsync(request, excluirId: null);

        // RN-07: el slug se resuelve contra todas las filas (incluidas las eliminadas)
        // para que una restauración nunca choque con un slug reutilizado.
        var slugBase = SlugRule.Generar($"{nombres} {apellidos}");
        var slug = slugBase;
        for (var i = 2; await db.Miembros.IgnoreQueryFilters().AnyAsync(m => m.Slug == slug); i++)
            slug = $"{slugBase}-{i}";

        var m = new Miembro
        {
            Nombres = nombres, Apellidos = apellidos, Slug = slug, CorreoInstitucional = correo,
            TipoVinculacion = request.TipoVinculacion, ProgramaAcademico = programa, Bio = bio,
            Foto = foto, MostrarCorreo = request.MostrarCorreo,
            Estado = EstadoMiembro.ACTIVO, FechaIngreso = DateOnly.FromDateTime(DateTime.UtcNow)
        };
        db.Miembros.Add(m);
        await db.SaveChangesAsync();
        await audit.RegistrarAsync("CREAR", "Miembro", m.Id.ToString(), despues: AAdminDto(m));
        return AAdminDto(m);
    }

    public async Task ActualizarAsync(int id, GuardarMiembroRequest request)
    {
        var m = await db.Miembros.FindAsync(id) ?? throw new NotFoundException("Miembro no encontrado.");
        var antes = AAdminDto(m);
        var (nombres, apellidos, correo, programa, bio, foto) = await ValidarAsync(request, excluirId: id);

        // El slug NO cambia en la edición: es la URL pública del perfil y debe ser estable.
        m.Nombres = nombres;
        m.Apellidos = apellidos;
        m.CorreoInstitucional = correo;
        m.TipoVinculacion = request.TipoVinculacion;
        m.ProgramaAcademico = programa;
        m.Bio = bio;
        m.Foto = foto;
        m.MostrarCorreo = request.MostrarCorreo;

        await db.SaveChangesAsync();
        await audit.RegistrarAsync("EDITAR", "Miembro", id.ToString(), antes: antes, despues: AAdminDto(m));
    }

    public async Task EliminarAsync(int id, int actorId)
    {
        var m = await db.Miembros.FindAsync(id) ?? throw new NotFoundException("Miembro no encontrado.");
        if (id == actorId) throw new DomainException("id", "No puedes eliminar tu propio perfil.");
        if (m.EsCoordinador) throw new DomainException("id", "No se puede eliminar al coordinador del semillero.");

        var liderados = await db.Proyectos.CountAsync(p => p.LiderId == id);
        if (liderados > 0)
            throw new DomainException("id", $"Lidera {liderados} proyecto(s); reasígnalos antes de eliminarlo.");

        m.EliminadoEn = DateTime.UtcNow;
        await db.SaveChangesAsync();
        // La sesión del miembro eliminado queda revocada de inmediato: el query filter de
        // EliminadoEn hace que OnTokenValidated (Program.cs) ya no lo encuentre ACTIVO.
        await audit.RegistrarAsync("ELIMINAR", "Miembro", id.ToString(), antes: AAdminDto(m));
    }

    public async Task RestaurarAsync(int id)
    {
        var m = await db.Miembros.IgnoreQueryFilters().FirstOrDefaultAsync(x => x.Id == id)
            ?? throw new NotFoundException("Miembro no encontrado.");
        if (m.EliminadoEn is null) return; // ya estaba activo: idempotente

        // Antes de restaurar, el correo y el slug deben seguir siendo únicos entre los activos.
        var conflicto = await db.Miembros
            .FirstOrDefaultAsync(x => x.Id != id && (x.CorreoInstitucional == m.CorreoInstitucional || x.Slug == m.Slug));
        if (conflicto is not null)
            throw new DomainException("id", $"Otro miembro activo ya usa su correo o slug ({conflicto.Nombres} {conflicto.Apellidos}).");

        m.EliminadoEn = null;
        await db.SaveChangesAsync();
        await audit.RegistrarAsync("RESTAURAR", "Miembro", id.ToString(), despues: AAdminDto(m));
    }
}
