using Microsoft.EntityFrameworkCore;
using Semillero.Api.Common.Audit;
using Semillero.Api.Common.Auth;
using Semillero.Api.Common.Errors;
using Semillero.Api.Data;
using Semillero.Api.Domain;
using Semillero.Api.Domain.Rules;

namespace Semillero.Api.Modules.Auth;

public class AuthService(AppDbContext db, JwtService jwt, AuditService audit)
{
    private const string MensajeDominioInvalido = "Solo se permiten cuentas institucionales @uptc.edu.co";
    private const string MensajeCuentaNoHabilitada = "Tu cuenta no está habilitada. Contacta al Docente Coordinador del semillero";

    public async Task<LoginResponse> LoginAsync(LoginRequest request)
    {
        // RN-01: dominio institucional obligatorio, antes que cualquier otra validación.
        if (!DominioUptcRule.EsValido(request.Correo))
            throw new DomainException("correo", MensajeDominioInvalido);

        var correo = request.Correo.Trim().ToLowerInvariant();
        var miembro = await db.Miembros.FirstOrDefaultAsync(m => m.CorreoInstitucional.ToLower() == correo);

        // RN-02: no se revela si el correo no existe o si existe pero no está ACTIVO/contraseña
        // incorrecta — mismo mensaje y mismo código de estado en los tres casos.
        var credencialesValidas = miembro is not null && miembro.Estado == EstadoMiembro.ACTIVO
            && miembro.PasswordHash is not null && BCrypt.Net.BCrypt.Verify(request.Password, miembro.PasswordHash);

        if (!credencialesValidas)
        {
            await audit.RegistrarAsync("LOGIN_FALLIDO", "Miembro", miembro?.Id.ToString(), despues: new { correo });
            throw new UnauthorizedAccessException(MensajeCuentaNoHabilitada);
        }

        var token = jwt.GenerarToken(miembro!);
        await audit.RegistrarAsync("LOGIN_EXITOSO", "Miembro", miembro!.Id.ToString(),
            actorId: miembro.Id, actorCorreo: miembro.CorreoInstitucional);
        return new LoginResponse(token, "Bearer", 60);
    }
}
