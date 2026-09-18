using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using Semillero.Api.Domain.Entities;

namespace Semillero.Api.Common.Auth;

/// <summary>Emite el JWT de acceso. Para el MVP la vigencia es de 60 minutos y no hay
/// refresh token (RF-006 completo con rotación de refresh token queda para cuando se
/// conecte el front y se decida el transporte por cookie — hoy el token viaja por
/// Authorization: Bearer para poder probarlo directo en Postman/Swagger).</summary>
public class JwtService(IConfiguration config)
{
    private readonly string _key = config["Jwt:Key"]!;
    private readonly string _issuer = config["Jwt:Issuer"] ?? "semillero-vrxr";

    public string GenerarToken(Miembro miembro)
    {
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, miembro.Id.ToString()),
            new("miembroId", miembro.Id.ToString()),
            new(ClaimTypes.Email, miembro.CorreoInstitucional),
            new(ClaimTypes.Name, $"{miembro.Nombres} {miembro.Apellidos}")
        };
        if (miembro.EsCoordinador) claims.Add(new Claim(ClaimTypes.Role, "DocenteCoordinador"));

        var credentials = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_key)), SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: _issuer,
            audience: _issuer,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(60),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
