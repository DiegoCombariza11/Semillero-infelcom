using Microsoft.EntityFrameworkCore;
using Semillero.Api.Domain;
using Semillero.Api.Domain.Entities;
using Semillero.Api.Domain.Rules;

namespace Semillero.Api.Data;

/// <summary>Contenido de los proyectos reales del Semillero VR/XR, tomado de sus manuales de
/// usuario (docs/proyectos). Separado de <see cref="Seed"/> porque es contenido editorial,
/// no dataset de pruebas, y porque debe llegar también a bases ya existentes (staging):
/// es idempotente por slug y busca los catálogos por nombre en vez de depender de IDs.</summary>
public static class ProyectosSemillero
{
    private record Definicion(
        string Titulo, string Resumen, string Descripcion, string PublicoObjetivo, string Caracteristicas,
        string Portada, (string Archivo, string Descripcion)[] Galeria, int Area, int[] Dispositivos, bool Destacado);

    public static void Asegurar(AppDbContext db)
    {
        var liderId = db.Miembros.Where(m => m.EsCoordinador).OrderBy(m => m.Id).Select(m => (int?)m.Id).FirstOrDefault();
        if (liderId is null) return;

        var vr = Catalogo(db, TipoCatalogo.TIPO_REALIDAD, "VR");
        var unity = Catalogo(db, TipoCatalogo.MOTOR, "Unity");
        var patrimonio = Catalogo(db, TipoCatalogo.AREA_TEMATICA, "Patrimonio");
        var educacion = Catalogo(db, TipoCatalogo.AREA_TEMATICA, "Educación");
        var quest2 = Catalogo(db, TipoCatalogo.DISPOSITIVO, "Meta Quest 2");
        var quest3 = Catalogo(db, TipoCatalogo.DISPOSITIVO, "Meta Quest 3");
        var quest3s = Catalogo(db, TipoCatalogo.DISPOSITIVO, "Meta Quest 3S");

        var definiciones = new[]
        {
            new Definicion(
                "Mosasaurus VR-UPTC",
                "Entorno submarino de realidad virtual para conocer al Mosasaurus, el Sachicasaurus y el Monquirasaurus, reptiles marinos hallados en Boyacá.",
                """
                Mosasaurus VR-UPTC es una aplicación de realidad virtual que recrea un entorno submarino inmersivo para apoyar la presentación del Museo Universitario de Ingeniería Geológica (MUIG) de la UPTC, donde se exhiben fósiles y se explica la teoría relacionada con el Mosasaurus, un reptil marino prehistórico.

                El Mosasaurus, el Sachicasaurus y el Monquirasaurus pertenecen a la familia de los mosasáuridos, reptiles marinos que habitaron los océanos durante el Cretácico Superior. En Sáchica y Villa de Leyva (Boyacá) se han encontrado fósiles importantes de estas especies, lo que convierte a la región en un sitio clave para el estudio de la fauna marina prehistórica.

                Durante la experiencia el usuario se desplaza físicamente por el fondo marino, observa peces, tiburones y, en la parte superior del escenario, un Mosasaurus a tamaño real nadando de forma natural, acompañado de sonido ambiental y de la narración explicativa de un museólogo del MUIG.
                """,
                "Niños, jóvenes y adultos interesados en la paleontología y la historia natural. Al ser una experiencia completamente visual y auditiva, es accesible incluso para niños que aún no saben leer; también sirve como apoyo en museos, colegios e instituciones académicas.",
                """
                Mosasaurus a escala real con animación de nado
                Fauna marina animada: peces y tiburones
                Sonido ambiental y narración guiada por el museólogo del MUIG
                No requiere controles: experiencia visual y auditiva
                Desplazamiento físico dentro del área de juego configurada
                Desarrollado en Unity y C#, optimizado para Meta Quest 3 y 3S
                """,
                "portada.jpg",
                [("mosasaurus.jpg", "El Mosasaurus nadando sobre el usuario en el entorno virtual"),
                 ("entorno.jpg", "Vista inicial del entorno submarino"),
                 ("usuario.jpg", "Usuario explorando la experiencia con el visor Meta Quest"),
                 ("area-juego.jpg", "Configuración del área de juego en el laboratorio")],
                patrimonio, [quest3, quest3s], true),

            new Definicion(
                "Dinosaur Island VR",
                "Isla interactiva con dinosaurios a escala reducida que se pueden tomar, mover y escalar con las manos, como apoyo al Museo de Ingeniería Geológica (MUIG) de la UPTC.",
                """
                Dinosaur Island es una aplicación de realidad virtual que transporta al usuario a una isla interactiva habitada por dinosaurios a escala reducida. Su objetivo es complementar la experiencia educativa del Museo Universitario de Ingeniería Geológica (MUIG) de la UPTC con un recurso visual inmersivo que enriquece el contenido paleontológico.

                En la isla se exhiben especies como el Triceratops, el Stegosaurus, el Tyrannosaurus rex, el Carnotaurus sastrei y el Velociraptor, además de fósiles representativos como el del Plateosaurus trossingensis, con un diseño visual que busca representar fielmente sus características morfológicas.

                La interacción se hace solo con las manos: con un gesto de pinza el usuario toma un dinosaurio, lo traslada por el entorno, lo rota y lo escala separando o acercando ambas manos. Un botón de reinicio devuelve todos los modelos a su posición inicial.
                """,
                "Visitantes del museo MUIG, estudiantes y docentes interesados en la paleontología, investigadores y público general. El entorno es muy intuitivo, por lo que niños y adultos mayores pueden disfrutar la experiencia.",
                """
                Seis especies de dinosaurios y fósiles con animación constante
                Interacción con seguimiento de manos: tomar, mover, rotar y escalar
                No requiere controles, solo el visor
                Botón de reinicio para restaurar la escena
                Sonido ambiente que simula un ecosistema prehistórico
                Compatible con Meta Quest 2, Quest 3 y Quest 3S
                """,
                "isla.jpg",
                [("isla.jpg", "Dinosaurios y fósiles en el entorno virtual"),
                 ("usuario.jpg", "Usuario interactuando con los dinosaurios mediante gestos"),
                 ("instalacion.jpg", "Instalación del APK en el visor mediante SideQuest")],
                patrimonio, [quest2, quest3, quest3s], true),

            new Definicion(
                "SPACEAPP VR-UPTC",
                "Experiencia visual inmersiva en la que el usuario pilota una nave espacial, cruza un portal interestelar y llega a una estación orbital con vista a la Tierra.",
                """
                SPACEAPP VR es una experiencia inmersiva de realidad virtual que transporta al usuario al espacio exterior. Como piloto de una nave espacial, inicia un recorrido visual entre naves colosales y portales interestelares hasta llegar a una estación de observación con vistas al planeta Tierra.

                La experiencia se compone de dos escenas. En la primera, el usuario está en la cabina de la nave y, al presionar el botón «Empezar», comienza un desplazamiento automático entre dos naves gigantes hasta un portal que activa un efecto de turbulencia. En la segunda aparece en una estación orbital con ventanales panorámicos, desde donde contempla la rotación de la estación, otras naves y la Tierra al fondo.

                Es una experiencia principalmente contemplativa: no requiere interacción continua más allá de iniciar el recorrido, y un botón «Reiniciar» permite repetirlo sin cerrar la aplicación.
                """,
                "Personas interesadas en la exploración espacial y la ciencia ficción, estudiantes y docentes que quieran ilustrar conceptos espaciales, visitantes de museos y ferias tecnológicas, y público general. No requiere experiencia previa en realidad virtual.",
                """
                Recorrido espacial guiado en dos escenas
                Efecto de turbulencia al cruzar el portal interestelar
                Estación orbital con vista a la Tierra en SkyBox de alta calidad
                Interacción mínima con el controlador: botones «Empezar» y «Reiniciar»
                Modelos basados en referencias de la NASA y la ESA
                Desarrollado en Unity para Meta Quest 3 y 3S
                """,
                "cabina.jpg",
                [("empezar.jpg", "Cabina de la nave con el botón «Empezar»"),
                 ("estacion.jpg", "Estación espacial de observación"),
                 ("usuarios.jpg", "Usuarios viviendo la experiencia en el laboratorio"),
                 ("zona-segura.jpg", "Marcación de la zona segura (Guardian) en el espacio de trabajo")],
                educacion, [quest3, quest3s], false),

            new Definicion(
                "Analítica de Datos VR-UPTC",
                "Cabina de cristal flotando en el espacio donde el usuario toma y manipula con las manos gráficos y diagramas de barras para analizar datos estadísticos.",
                """
                Analítica de Datos VR es una aplicación de realidad virtual que permite interactuar con gráficos y diagramas de barras dentro de una cabina de cristal que flota en el espacio. Su propósito es ofrecer una forma más dinámica e intuitiva de visualizar datos que una pantalla tradicional.

                En el centro del entorno hay dos mesas con objetos interactivos —gráficos, diagramas de barras y pantallas con datos— que el usuario puede agarrar, mover y manipular con movimientos naturales de las manos para observarlos desde diferentes perspectivas y entender la información en tiempo real.

                La aplicación fue desarrollada en Unity y se distribuye como APK para visores Meta Quest.
                """,
                "Estudiantes que buscan una forma interactiva de aprender estadística y análisis de datos, profesionales de datos que exploran nuevas formas de presentar grandes volúmenes de información e investigadores que quieren visualizar sus resultados de forma inmersiva.",
                """
                Visualización de datos estadísticos en 3D
                Gráficos y diagramas que se toman y mueven con las manos
                Entorno de cabina de cristal flotando en el espacio
                Exploración libre con desplazamiento físico
                Desarrollado en Unity para Meta Quest
                """,
                "cabina.jpg",
                [("tablero.jpg", "Tablero de indicadores dentro de la cabina"),
                 ("graficos.jpg", "Manipulación de diagramas de barras con las manos"),
                 ("interaccion.jpg", "Elementos interactivos de la aplicación"),
                 ("entorno.jpg", "Entorno virtual de AnaliticaVR"),
                 ("usuario.jpg", "Usuaria utilizando la aplicación")],
                educacion, [quest3], false),
        };

        var orden = 0;
        foreach (var d in definiciones)
        {
            orden++;
            var slug = SlugRule.Generar(d.Titulo);
            if (db.Proyectos.IgnoreQueryFilters().Any(p => p.Slug == slug)) continue;
            var carpeta = $"/assets/proyectos/{slug}";
            var proyecto = new Proyecto
            {
                Titulo = d.Titulo, Slug = slug, Resumen = d.Resumen, Descripcion = d.Descripcion.Trim(),
                PublicoObjetivo = d.PublicoObjetivo, Caracteristicas = d.Caracteristicas.Trim(),
                EstadoDesarrollo = EstadoDesarrollo.FINALIZADO, EstadoEditorial = EstadoEditorial.PUBLICADO,
                LiderId = liderId.Value, AreaTematicaId = d.Area, Destacado = d.Destacado, Orden = orden,
                ImagenPortadaUrl = $"{carpeta}/{d.Portada}", UrlManual = $"{carpeta}/manual.pdf"
            };
            db.Proyectos.Add(proyecto);
            db.SaveChanges();

            db.ProyectoCatalogos.AddRange(
                new[] { vr, unity }.Concat(d.Dispositivos)
                    .Select(id => new ProyectoCatalogo { ProyectoId = proyecto.Id, CatalogoItemId = id }));
            db.ProyectoImagenes.AddRange(d.Galeria.Select((g, i) => new ProyectoImagen
            {
                ProyectoId = proyecto.Id, Url = $"{carpeta}/{g.Archivo}", Descripcion = g.Descripcion, Orden = i
            }));
        }
        db.SaveChanges();
    }

    /// <summary>Busca un valor de catálogo por nombre y lo crea si no existe.</summary>
    private static int Catalogo(AppDbContext db, TipoCatalogo tipo, string nombre)
    {
        var item = db.CatalogoItems.FirstOrDefault(c => c.Tipo == tipo && c.Nombre == nombre);
        if (item is null)
        {
            item = new CatalogoItem { Tipo = tipo, Nombre = nombre, Slug = SlugRule.Generar(nombre) };
            db.CatalogoItems.Add(item);
            db.SaveChanges();
        }
        return item.Id;
    }
}
