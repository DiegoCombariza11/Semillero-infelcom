using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Semillero.Api.Data;

namespace Semillero.Api.Modules.Auth;

[ApiController]
[Route("api/v1/auth")]
public class AuthController(AuthService authService, AppDbContext db) : ControllerBase
{
    [HttpPost("login")]
    [EnableRateLimiting("auth")]
    public async Task<ActionResult<LoginResponse>> Login(LoginRequest request) =>
        Ok(await authService.LoginAsync(request));

    [HttpGet("me")]
    [Authorize]
    public async Task<ActionResult<MeResponse>> Me()
    {
        var id = int.Parse(User.FindFirstValue("miembroId")!);
        var m = await db.Miembros.FirstAsync(x => x.Id == id);
        return Ok(new MeResponse(m.Id, m.Nombres, m.Apellidos, m.CorreoInstitucional, m.EsCoordinador));
    }
}
