using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

namespace Semillero.Api.Common.Errors;

/// <summary>Traduce las excepciones de dominio a application/problem+json (RFC 7807),
/// con los mensajes literales que piden los criterios de aceptación del SRS.</summary>
public class DomainExceptionHandler : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext httpContext, Exception exception, CancellationToken ct)
    {
        var (status, detail, errors) = exception switch
        {
            DomainException d => (StatusCodes.Status400BadRequest, d.Message, new Dictionary<string, string[]> { [d.Campo] = [d.Message] }),
            ForbiddenException f => (StatusCodes.Status403Forbidden, f.Message, null),
            NotFoundException n => (StatusCodes.Status404NotFound, n.Message, null),
            ConflictException c => (StatusCodes.Status409Conflict, c.Message, null),
            Domain.Rules.TransicionInvalidaException t => (StatusCodes.Status409Conflict, t.Message, null),
            UnauthorizedAccessException u => (StatusCodes.Status401Unauthorized, u.Message, null),
            _ => (StatusCodes.Status500InternalServerError, "Ocurrió un error inesperado.", null)
        };

        if (status == StatusCodes.Status500InternalServerError)
        {
            var logger = httpContext.RequestServices.GetRequiredService<ILogger<DomainExceptionHandler>>();
            logger.LogError(exception, "Error no controlado en {Path}", httpContext.Request.Path);
        }

        httpContext.Response.StatusCode = status;
        httpContext.Response.ContentType = "application/problem+json";

        var problem = new ProblemDetails
        {
            Status = status,
            Title = status == StatusCodes.Status400BadRequest ? "Error de validación" : detail,
            Detail = detail
        };
        if (errors is not null) problem.Extensions["errors"] = errors;

        await httpContext.Response.WriteAsJsonAsync(problem, ct);
        return true;
    }
}
