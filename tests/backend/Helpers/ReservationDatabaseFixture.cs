using EcoCharge.Api.Data;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace EcoCharge.Tests.Helpers;

public class ReservationDatabaseFixture : IAsyncLifetime
{
    private readonly string _connectionString =
        Environment.GetEnvironmentVariable(
            "ECOCHARGE_TEST_CONNECTION_STRING")
        ?? throw new InvalidOperationException(
            "Test database connection string is missing.");

    public AppDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseNpgsql(_connectionString)
            .Options;

        return new AppDbContext(options);
    }

    public async Task InitializeAsync()
    {
        await using var context = CreateContext();

        await context.Database.MigrateAsync();
    }

    public Task DisposeAsync()
    {
        return Task.CompletedTask;
    }
}