using System.Text;
using System.Text.Json.Serialization;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Npgsql;
using Semillero.Api.Common.Audit;
using Semillero.Api.Common.Auth;
using Semillero.Api.Common.Errors;
using Semillero.Api.Data;
using Semillero.Api.Domain;
using Semillero.Api.Modules.Auth;
using Semillero.Api.Modules.Media;
using Semillero.Api.Modules.Miembros;
using Semillero.Api.Modules.Postulaciones;
using Semillero.Api.Modules.Proyectos;

var builder = WebApplication.CreateBuilder(args);

// PostgreSQL is the deployment default; InMemory remains available for local demos.
var dbProvider = builder.Configuration["Database:Provider"]
    ?? (builder.Environment.IsDevelopment() ? "InMemory" : "Postgres");
var connectionString = NormalizePostgresConnectionString(
    builder.Configuration.GetConnectionString("Default"));
builder.Services.AddDbContext<AppDbContext>(options =>
{
    if (dbProvider == "Postgres")
        options.UseNpgsql(connectionString);
    else
        options.UseInMemoryDatabase(builder.Configuration["Database:InMemoryName"] ?? "semillero");
});

builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<AuditService>();
builder.Services.AddSingleton<JwtService>();
builder.Services.AddExceptionHandler<DomainExceptionHandler>();

builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<MiembrosService>();
builder.Services.AddScoped<ProyectosService>();
builder.Services.AddScoped<PostulacionesService>();
builder.Services.AddSingleton<MediaStorage>();

// --- Controllers + JSON: enums as strings (RNF-22 contract, no hardcoded ints on the front) ---
builder.Services
    .AddControllers()
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));

builder.Services.AddProblemDetails();

// --- CORS: Angular/Vite dev server, configurable per environment ---
var corsOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? ["http://localhost:4200"];
corsOrigins = corsOrigins
    .Append("https://semillero-infelcom-dev-web.onrender.com")
    .Append("https://infelcom-semvr.com")
    .Append("https://www.infelcom-semvr.com")
    .Distinct(StringComparer.OrdinalIgnoreCase)
    .ToArray();
builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
        // En desarrollo se acepta cualquier puerto local (Vite, preview, proxies del IDE);
        // fuera de desarrollo solo la lista explícita.
        policy.SetIsOriginAllowed(origin =>
                corsOrigins.Contains(origin, StringComparer.OrdinalIgnoreCase)
                || (builder.Environment.IsDevelopment()
                    && Uri.TryCreate(origin, UriKind.Absolute, out var uri) && uri.IsLoopback))
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials());
});

// --- JWT Bearer auth (RF-001/RF-002 contingency, RNF-06) ---
var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException("Falta configurar Jwt:Key (variable de entorno JWT__KEY).");
var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "semillero-vrxr";

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwtIssuer,
            ValidateAudience = true,
            ValidAudience = jwtIssuer,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ClockSkew = TimeSpan.FromSeconds(30)
        };
        // RF-008: sin refresh token ni blacklist en el MVP, la revocación se logra
        // revalidando el estado del miembro en BD en cada petición autenticada.
        options.Events = new JwtBearerEvents
        {
            OnTokenValidated = async ctx =>
            {
                var miembroId = int.Parse(ctx.Principal!.FindFirst("miembroId")!.Value);
                var db = ctx.HttpContext.RequestServices.GetRequiredService<AppDbContext>();
                var activo = await db.Miembros.AnyAsync(m => m.Id == miembroId && m.Estado == EstadoMiembro.ACTIVO);
                if (!activo) ctx.Fail("El miembro ya no está activo.");
            }
        };
    });

// --- RBAC policies (RF-004, RNF-03) ---
builder.Services.AddAuthorizationBuilder()
    .AddPolicy("Coordinador", p => p.RequireRole("DocenteCoordinador"))
    .AddPolicy("Autenticado", p => p.RequireAuthenticatedUser());

// --- Rate limiting (RNF-07, CA-08): auth endpoints and public forms ---
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

    options.AddPolicy("auth", ctx => RateLimitPartition.GetFixedWindowLimiter(
        partitionKey: ctx.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        factory: _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = 10,
            Window = TimeSpan.FromMinutes(1)
        }));

    options.AddPolicy("public-form", ctx => RateLimitPartition.GetFixedWindowLimiter(
        partitionKey: ctx.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        factory: _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = 5,
            Window = TimeSpan.FromMinutes(10)
        }));
});

// --- Swagger / OpenAPI, with Bearer "Authorize" button ---
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Semillero VR/XR API",
        Version = "v1",
        Description = "API del Portal del Semillero de Realidad Virtual y Realidad Extendida (SRS-SVRXR-001 v1.1)"
    });

    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Token JWT obtenido en POST /api/v1/auth/login"
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

string? NormalizePostgresConnectionString(string? value)
{
    if (string.IsNullOrWhiteSpace(value)
        || (!value.StartsWith("postgres://", StringComparison.OrdinalIgnoreCase)
            && !value.StartsWith("postgresql://", StringComparison.OrdinalIgnoreCase)))
        return value;

    var uri = new Uri(value);
    var credentials = uri.UserInfo.Split(':', 2);
    if (credentials.Length != 2)
        throw new InvalidOperationException("La URL de PostgreSQL debe incluir usuario y contraseña.");

    var connection = new NpgsqlConnectionStringBuilder
    {
        Host = uri.Host,
        Port = uri.Port > 0 ? uri.Port : 5432,
        Database = uri.AbsolutePath.Trim('/'),
        Username = Uri.UnescapeDataString(credentials[0]),
        Password = Uri.UnescapeDataString(credentials[1]),
        SslMode = SslMode.Require
    };

    return connection.ConnectionString;
}

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    if (dbProvider == "Postgres")
        db.Database.Migrate();
    else
        db.Database.EnsureCreated();
    Seed.Ejecutar(db);
    ProyectosSemillero.Asegurar(db);
}

app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("Frontend");

// Multimedia subida por el panel (portadas, galerías, manuales). nosniff evita que el
// navegador reinterprete un archivo como HTML/JS aunque alguien logre colar uno.
var media = app.Services.GetRequiredService<MediaStorage>();
Directory.CreateDirectory(media.Directorio);
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(media.Directorio),
    RequestPath = MediaStorage.RutaPublica,
    OnPrepareResponse = ctx =>
    {
        ctx.Context.Response.Headers.XContentTypeOptions = "nosniff";
        ctx.Context.Response.Headers.CacheControl = "public, max-age=604800";
    }
});

app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();

public partial class Program;
