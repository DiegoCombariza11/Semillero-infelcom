using Microsoft.EntityFrameworkCore;
using Semillero.Api.Common.Audit;
using Semillero.Api.Common.Errors;
using Semillero.Api.Data;
using Semillero.Api.Domain;
using Semillero.Api.Domain.Entities;
using Semillero.Api.Domain.Rules;

namespace Semillero.Api.Modules.Postulaciones;

public class PostulacionesService(AppDbContext db, AuditService audit)
{
    private static PostulacionDto ADto(Postulacion p) =>
        new(p.Id, p.Nombres, p.Correo, p.ProgramaAcademico, p.Estado, p.Motivo, p.MiembroCreadoId, p.CreadaEn);

    public async Task<PostulacionDto> CrearAsync(CrearPostulacionRequest request)
    {
        // RN-01: correo institucional obligatorio también en el formulario público.
        if (!DominioUptcRule.EsValido(request.Correo))
            throw new DomainException("correo", "Solo se permiten cuentas institucionales @uptc.edu.co");

        // RN-12: consentimiento explícito antes de aceptar el envío.
        if (!request.AceptaPolitica)
            throw new DomainException("aceptaPolitica", "Debe aceptar la política de tratamiento de datos para continuar.");

        var p = new Postulacion
        {
            Nombres = request.Nombres, CodigoEstudiantil = request.CodigoEstudiantil, Correo = request.Correo,
            ProgramaAcademico = request.ProgramaAcademico, Semestre = request.Semestre,
            AreasInteres = request.AreasInteres is null ? null : string.Join(",", request.AreasInteres),
            Motivacion = request.Motivacion, AceptaPolitica = true
        };
        db.Postulaciones.Add(p);
        await db.SaveChangesAsync();
        await audit.RegistrarAsync("CREAR", "Postulacion", p.Id.ToString());
        return ADto(p);
    }

    public async Task<List<PostulacionDto>> ListarAsync(EstadoPostulacion? estado)
    {
        var query = db.Postulaciones.AsQueryable();
        if (estado is not null) query = query.Where(p => p.Estado == estado);
        return await query.OrderByDescending(p => p.CreadaEn).Select(p => ADto(p)).ToListAsync();
    }

    public async Task CambiarEstadoAsync(int id, CambiarEstadoPostulacionRequest request)
    {
        var p = await db.Postulaciones.FindAsync(id) ?? throw new NotFoundException("Postulación no encontrada.");
        var anterior = p.Estado;
        p.Estado = request.Estado;
        p.Motivo = request.Motivo;
        await db.SaveChangesAsync();
        await audit.RegistrarAsync("CAMBIO_ESTADO", "Postulacion", id.ToString(),
            antes: new { estado = anterior.ToString() }, despues: new { estado = request.Estado.ToString() });
    }

    public async Task<int> AceptarAsync(int id)
    {
        var p = await db.Postulaciones.FindAsync(id) ?? throw new NotFoundException("Postulación no encontrada.");
        if (p.Estado == EstadoPostulacion.ACEPTADA)
            throw new ConflictException("La postulación ya fue aceptada.");

        if (await db.Miembros.AnyAsync(m => m.CorreoInstitucional == p.Correo))
            throw new ConflictException("Ya existe un miembro con ese correo institucional.");

        var slugBase = SlugRule.Generar(p.Nombres);
        var slug = slugBase;
        var i = 2;
        while (await db.Miembros.IgnoreQueryFilters().AnyAsync(m => m.Slug == slug)) slug = $"{slugBase}-{i++}";

        var miembro = new Miembro
        {
            Nombres = p.Nombres, Apellidos = "", Slug = slug, CorreoInstitucional = p.Correo,
            TipoVinculacion = TipoVinculacion.ESTUDIANTE_PREGRADO, ProgramaAcademico = p.ProgramaAcademico,
            Estado = EstadoMiembro.ACTIVO, FechaIngreso = DateOnly.FromDateTime(DateTime.UtcNow)
        };
        db.Miembros.Add(miembro);
        await db.SaveChangesAsync(); // asigna miembro.Id (autogenerado)

        p.Estado = EstadoPostulacion.ACEPTADA;
        p.MiembroCreadoId = miembro.Id;
        await db.SaveChangesAsync();

        await audit.RegistrarAsync("ACEPTAR", "Postulacion", id.ToString(), despues: new { miembroCreadoId = miembro.Id });
        return miembro.Id;
    }
}
