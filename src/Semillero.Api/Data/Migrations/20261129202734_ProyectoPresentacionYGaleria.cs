using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Semillero.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class ProyectoPresentacionYGaleria : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Caracteristicas",
                table: "Proyectos",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ImagenPortadaUrl",
                table: "Proyectos",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "Orden",
                table: "Proyectos",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            // Los proyectos que ya existían quedan al final del catálogo, conservando su orden
            // relativo; los del semillero (ProyectosSemillero) usan las posiciones 1..n.
            migrationBuilder.Sql("UPDATE \"Proyectos\" SET \"Orden\" = 100 + \"Id\";");

            migrationBuilder.AddColumn<string>(
                name: "PublicoObjetivo",
                table: "Proyectos",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "UrlManual",
                table: "Proyectos",
                type: "text",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "ProyectoImagenes",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ProyectoId = table.Column<int>(type: "integer", nullable: false),
                    Url = table.Column<string>(type: "text", nullable: false),
                    Descripcion = table.Column<string>(type: "text", nullable: true),
                    Orden = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProyectoImagenes", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProyectoImagenes_ProyectoId_Orden",
                table: "ProyectoImagenes",
                columns: new[] { "ProyectoId", "Orden" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ProyectoImagenes");

            migrationBuilder.DropColumn(
                name: "Caracteristicas",
                table: "Proyectos");

            migrationBuilder.DropColumn(
                name: "ImagenPortadaUrl",
                table: "Proyectos");

            migrationBuilder.DropColumn(
                name: "Orden",
                table: "Proyectos");

            migrationBuilder.DropColumn(
                name: "PublicoObjetivo",
                table: "Proyectos");

            migrationBuilder.DropColumn(
                name: "UrlManual",
                table: "Proyectos");
        }
    }
}
