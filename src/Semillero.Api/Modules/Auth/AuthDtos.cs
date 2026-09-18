namespace Semillero.Api.Modules.Auth;

public record LoginRequest(string Correo, string Password);

public record LoginResponse(string Token, string TokenType, int ExpiraEnMinutos);

public record MeResponse(int Id, string Nombres, string Apellidos, string CorreoInstitucional, bool EsCoordinador);
