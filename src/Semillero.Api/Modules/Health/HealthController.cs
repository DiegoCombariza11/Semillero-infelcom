using Microsoft.AspNetCore.Mvc;
using Semillero.Api.Data;

namespace Semillero.Api.Modules.Health;

[ApiController]
[Route("api/v1/health")]
public class HealthController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public IActionResult Get() => Ok(new { status = "ok", db = db.Database.CanConnect() ? "ok" : "error" });
}
