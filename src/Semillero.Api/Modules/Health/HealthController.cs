using Microsoft.AspNetCore.Mvc;

namespace Semillero.Api.Modules.Health;

[ApiController]
[Route("api/v1/health")]
public class HealthController : ControllerBase
{
    [HttpGet]
    public IActionResult Get() => Ok(new { status = "ok" });
}
