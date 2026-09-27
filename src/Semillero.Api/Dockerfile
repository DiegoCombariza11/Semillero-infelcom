FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY src/Semillero.Api/Semillero.Api.csproj src/Semillero.Api/
RUN dotnet restore src/Semillero.Api/Semillero.Api.csproj

COPY src/Semillero.Api/ src/Semillero.Api/
RUN dotnet publish src/Semillero.Api/Semillero.Api.csproj \
    --configuration Release \
    --no-restore \
    --output /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .

ENV ASPNETCORE_ENVIRONMENT=Production
EXPOSE 8080

ENTRYPOINT ["sh", "-c", "dotnet Semillero.Api.dll --urls http://0.0.0.0:${PORT:-8080}"]