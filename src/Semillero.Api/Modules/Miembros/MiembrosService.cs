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
}
