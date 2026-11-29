using Microsoft.EntityFrameworkCore;
using Semillero.Api.Domain.Entities;

namespace Semillero.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Miembro> Miembros => Set<Miembro>();
    public DbSet<CatalogoItem> CatalogoItems => Set<CatalogoItem>();
    public DbSet<Proyecto> Proyectos => Set<Proyecto>();
    public DbSet<ProyectoCatalogo> ProyectoCatalogos => Set<ProyectoCatalogo>();
    public DbSet<ProyectoMiembro> ProyectoMiembros => Set<ProyectoMiembro>();
    public DbSet<ProyectoImagen> ProyectoImagenes => Set<ProyectoImagen>();
    public DbSet<Postulacion> Postulaciones => Set<Postulacion>();
    public DbSet<Noticia> Noticias => Set<Noticia>();
    public DbSet<Guia> Guias => Set<Guia>();
    public DbSet<RegistroAuditoria> RegistrosAuditoria => Set<RegistroAuditoria>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Miembro>().HasIndex(m => m.CorreoInstitucional).IsUnique();
        modelBuilder.Entity<Miembro>().HasIndex(m => m.Slug).IsUnique();
        modelBuilder.Entity<Miembro>().HasQueryFilter(m => m.EliminadoEn == null);

        modelBuilder.Entity<Proyecto>().HasIndex(p => p.Slug).IsUnique();
        modelBuilder.Entity<Proyecto>().HasQueryFilter(p => p.EliminadoEn == null);

        modelBuilder.Entity<Noticia>().HasIndex(n => n.Slug).IsUnique();
        modelBuilder.Entity<Guia>().HasIndex(g => g.Slug).IsUnique();
        modelBuilder.Entity<CatalogoItem>().HasIndex(c => new { c.Tipo, c.Slug }).IsUnique();

        modelBuilder.Entity<ProyectoCatalogo>().HasKey(pc => new { pc.ProyectoId, pc.CatalogoItemId });
        modelBuilder.Entity<ProyectoMiembro>().HasKey(pm => new { pm.ProyectoId, pm.MiembroId, pm.FechaDesde });
        modelBuilder.Entity<ProyectoImagen>().HasIndex(pi => new { pi.ProyectoId, pi.Orden });
    }
}
