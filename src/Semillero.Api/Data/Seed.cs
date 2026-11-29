using Semillero.Api.Domain;
using Semillero.Api.Domain.Entities;
using Semillero.Api.Domain.Rules;

namespace Semillero.Api.Data;

/// <summary>Datos de arranque: catálogos maestros + el dataset exacto de CA-03/CA-04/CA-06
/// del SRS, para que la colección Postman funcione contra datos conocidos desde el
/// primer arranque. Idempotente: no hace nada si ya hay miembros.</summary>
public static class Seed
{
    public const string PasswordSemilla = "Semillero2026!";

    public static void Ejecutar(AppDbContext db)
    {
        if (db.Miembros.Any()) return;

        var tiposRealidad = CrearCatalogo(db, TipoCatalogo.TIPO_REALIDAD, "VR", "AR", "MR", "WebXR");
        var motores = CrearCatalogo(db, TipoCatalogo.MOTOR, "Unity", "Unreal Engine", "Godot", "Three.js/WebXR");
        var dispositivos = CrearCatalogo(db, TipoCatalogo.DISPOSITIVO,
            "Meta Quest 3", "Android ARCore", "HTC Vive", "WebXR en navegador");
        var roles = CrearCatalogo(db, TipoCatalogo.ROL_TECNICO,
            "Investigador Principal", "Programador XR", "Modelador 3D",
            "Diseñador de Interacción", "Diseñador de Sonido", "Tester");
        var areas = CrearCatalogo(db, TipoCatalogo.AREA_TEMATICA,
            "Educación", "Salud", "Patrimonio", "Industria", "Entretenimiento");
        CrearCatalogo(db, TipoCatalogo.PROGRAMA_ACADEMICO,
            "Ingeniería de Sistemas", "Ingeniería Electrónica", "Diseño Gráfico");
        db.SaveChanges();

        var coordinador = new Miembro
        {
            Nombres = "Coordinador", Apellidos = "Semillero", Slug = "coordinador-semillero",
            CorreoInstitucional = "coordinador@uptc.edu.co", TipoVinculacion = TipoVinculacion.DOCENTE,
            Estado = EstadoMiembro.ACTIVO, FechaIngreso = new DateOnly(2023, 1, 15),
            Bio = "Docente Coordinador del Semillero VR/XR.", MostrarCorreo = true,
            EsCoordinador = true, PasswordHash = BCrypt.Net.BCrypt.HashPassword(PasswordSemilla)
        };
        var ana = new Miembro
        {
            Nombres = "Ana", Apellidos = "Gómez", Slug = "ana-gomez",
            CorreoInstitucional = "ana.gomez@uptc.edu.co", TipoVinculacion = TipoVinculacion.ESTUDIANTE_PREGRADO,
            ProgramaAcademico = "Ingeniería de Sistemas", Estado = EstadoMiembro.ACTIVO,
            FechaIngreso = new DateOnly(2024, 2, 1), Bio = "Modeladora 3D del semillero.",
            MostrarCorreo = false, Telefono = "3001234567", CorreoPersonal = "ana.personal@gmail.com",
            GithubUrl = "https://github.com/anagomez", PasswordHash = BCrypt.Net.BCrypt.HashPassword(PasswordSemilla)
        };
        var egresado = new Miembro
        {
            Nombres = "Egresado", Apellidos = "Ejemplo", Slug = "egresado-ejemplo",
            CorreoInstitucional = "egresado@uptc.edu.co", TipoVinculacion = TipoVinculacion.EGRESADO,
            Estado = EstadoMiembro.EGRESADO, FechaIngreso = new DateOnly(2020, 1, 20),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(PasswordSemilla)
        };
        db.Miembros.AddRange(coordinador, ana, egresado);
        db.SaveChanges();

        var vr = IdDe(tiposRealidad, "VR");
        var ar = IdDe(tiposRealidad, "AR");
        var unity = IdDe(motores, "Unity");
        var unreal = IdDe(motores, "Unreal Engine");
        var quest3 = IdDe(dispositivos, "Meta Quest 3");
        var arcore = IdDe(dispositivos, "Android ARCore");
        var patrimonio = IdDe(areas, "Patrimonio");
        var salud = IdDe(areas, "Salud");
        var industria = IdDe(areas, "Industria");
        var modeladora3d = IdDe(roles, "Modelador 3D");

        var museoVr = new Proyecto
        {
            Titulo = "Museo VR", Slug = SlugRule.Generar("Museo VR"),
            Resumen = "Recorrido virtual por el museo patrimonial de la UPTC.",
            EstadoDesarrollo = EstadoDesarrollo.FINALIZADO, EstadoEditorial = EstadoEditorial.PUBLICADO,
            LiderId = coordinador.Id, UrlGithub = "https://github.com/infelcom/museo-vr",
            AreaTematicaId = patrimonio, Destacado = true
        };
        var anatomiaAr = new Proyecto
        {
            Titulo = "Anatomía AR", Slug = SlugRule.Generar("Anatomía AR"),
            Resumen = "Visualización anatómica en realidad aumentada para estudiantes de salud.",
            EstadoDesarrollo = EstadoDesarrollo.EN_DESARROLLO, EstadoEditorial = EstadoEditorial.PUBLICADO,
            LiderId = coordinador.Id, UrlGithub = "https://github.com/infelcom/anatomia-ar",
            AreaTematicaId = salud
        };
        var ciudadXr = new Proyecto
        {
            Titulo = "Ciudad XR", Slug = SlugRule.Generar("Ciudad XR"),
            Resumen = "Simulación urbana inmersiva para planeación industrial.",
            EstadoDesarrollo = EstadoDesarrollo.EN_DESARROLLO, EstadoEditorial = EstadoEditorial.PUBLICADO,
            LiderId = coordinador.Id, UrlGithub = "https://github.com/infelcom/ciudad-xr",
            AreaTematicaId = industria
        };
        var labQuimicoAr = new Proyecto
        {
            // Sin dispositivo objetivo a propósito: dataset de CA-06 (ficha técnica incompleta).
            Titulo = "Laboratorio Químico AR", Slug = SlugRule.Generar("Laboratorio Químico AR"),
            Resumen = "Prácticas de laboratorio químico simuladas en AR.",
            EstadoDesarrollo = EstadoDesarrollo.FORMULACION, EstadoEditorial = EstadoEditorial.BORRADOR,
            LiderId = ana.Id, AreaTematicaId = salud
        };
        db.Proyectos.AddRange(museoVr, anatomiaAr, ciudadXr, labQuimicoAr);
        db.SaveChanges();

        db.ProyectoCatalogos.AddRange(
            new ProyectoCatalogo { ProyectoId = museoVr.Id, CatalogoItemId = vr },
            new ProyectoCatalogo { ProyectoId = museoVr.Id, CatalogoItemId = unity },
            new ProyectoCatalogo { ProyectoId = museoVr.Id, CatalogoItemId = quest3 },

            new ProyectoCatalogo { ProyectoId = anatomiaAr.Id, CatalogoItemId = ar },
            new ProyectoCatalogo { ProyectoId = anatomiaAr.Id, CatalogoItemId = unity },
            new ProyectoCatalogo { ProyectoId = anatomiaAr.Id, CatalogoItemId = arcore },

            new ProyectoCatalogo { ProyectoId = ciudadXr.Id, CatalogoItemId = vr },
            new ProyectoCatalogo { ProyectoId = ciudadXr.Id, CatalogoItemId = unreal },
            new ProyectoCatalogo { ProyectoId = ciudadXr.Id, CatalogoItemId = quest3 },

            new ProyectoCatalogo { ProyectoId = labQuimicoAr.Id, CatalogoItemId = ar },
            new ProyectoCatalogo { ProyectoId = labQuimicoAr.Id, CatalogoItemId = unity }
        );
        db.ProyectoMiembros.Add(new ProyectoMiembro
        {
            ProyectoId = museoVr.Id, MiembroId = ana.Id, RolTecnicoId = modeladora3d
        });
        db.SaveChanges();

        // Los proyectos de demostración del SRS (CA-03/CA-06) van después de los reales
        // del semillero (ProyectosSemillero, Orden 1..n).
        foreach (var (demo, orden) in new[] { (museoVr, 10), (anatomiaAr, 11), (ciudadXr, 12), (labQuimicoAr, 13) })
            demo.Orden = orden;
        db.SaveChanges();

        var guia = new Guia
        {
            Titulo = "Checklist de registro de software ante la DNDA", Slug = "checklist-dnda",
            Categoria = "Registro de software",
            Contenido = "1. Reunir código fuente. 2. Diligenciar formulario DNDA. 3. Radicar solicitud.",
            Visibilidad = Visibilidad.INTERNA, Version = 1, ResponsableId = coordinador.Id
        };
        var guiaPublica = new Guia
        {
            Titulo = "Licenciamiento de código abierto", Slug = "licenciamiento-codigo-abierto",
            Categoria = "Propiedad intelectual",
            Contenido = "Guía pública sobre licencias SPDX recomendadas para proyectos XR.",
            Visibilidad = Visibilidad.PUBLICA, Version = 1, ResponsableId = coordinador.Id
        };
        db.Guias.AddRange(guia, guiaPublica);

        db.Noticias.Add(new Noticia
        {
            Titulo = "El semillero abre convocatoria 2026-I", Slug = "convocatoria-2026-1",
            Resumen = "Nuevas plazas para estudiantes interesados en VR/XR.",
            Contenido = "Contenido completo de la noticia...", Categoria = "Convocatoria",
            AutorId = coordinador.Id, Publicada = true, PublicadaEn = DateTime.UtcNow
        });
        db.SaveChanges();
    }

    private static List<CatalogoItem> CrearCatalogo(AppDbContext db, TipoCatalogo tipo, params string[] nombres)
    {
        var items = nombres.Select(n => new CatalogoItem { Tipo = tipo, Nombre = n, Slug = SlugRule.Generar(n) }).ToList();
        db.CatalogoItems.AddRange(items);
        return items;
    }

    private static int IdDe(List<CatalogoItem> items, string nombre) =>
        items.First(i => i.Nombre == nombre).Id;
}
