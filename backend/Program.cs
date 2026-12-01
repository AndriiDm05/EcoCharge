using EcoCharge.Api.Data;
using Microsoft.EntityFrameworkCore;
using EcoCharge.Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddHealthChecks();

// Database configuration
var connectionString = builder.Configuration
    .GetConnectionString("DefaultConnection");

if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException(
        "DefaultConnection is missing.");
}

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(connectionString));

// Application services
builder.Services.AddScoped<EnergyService>();
builder.Services.AddScoped<ReservationService>();

// External Carbon Intensity API
builder.Services.AddHttpClient<CarbonIntensityService>(client =>
{
    client.BaseAddress = new Uri(
        "https://api.carbonintensity.org.uk/");

    client.Timeout = TimeSpan.FromSeconds(15);
});

// CORS configuration
var allowedOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>()
    ?? ["http://localhost:5173"];

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        policy
            .WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseCors("Frontend");

app.MapControllers();

app.MapHealthChecks("/health");

app.Run();