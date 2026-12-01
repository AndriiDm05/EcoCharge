using System.Net;
using System.Text;
using EcoCharge.Api.Services;
using EcoCharge.Tests.Helpers;
using Xunit;

namespace EcoCharge.Tests.Services;

public class CarbonIntensityServiceTests
{
    private static readonly DateTimeOffset From =
        new(2026, 11, 30, 0, 0, 0, TimeSpan.Zero);

    private static readonly DateTimeOffset To =
        From.AddHours(1);

    private static HttpClient CreateClient(
        HttpStatusCode statusCode,
        string content)
    {
        var handler = new FakeHttpMessageHandler(_ =>
            new HttpResponseMessage(statusCode)
            {
                Content = new StringContent(
                    content,
                    Encoding.UTF8,
                    "application/json")
            });

        return new HttpClient(handler)
        {
            BaseAddress = new Uri(
                "https://api.carbonintensity.org.uk/")
        };
    }

    [Fact]
    public async Task GetGenerationAsync_ValidResponse_ReturnsData()
    {
        const string json = """
        {
            "data": [
                {
                    "from": "2026-11-30T00:00Z",
                    "to": "2026-11-30T00:30Z",
                    "generationmix": [
                        {
                            "fuel": "wind",
                            "perc": 70
                        },
                        {
                            "fuel": "gas",
                            "perc": 30
                        }
                    ]
                }
            ]
        }
        """;

        using var client = CreateClient(
            HttpStatusCode.OK, json);

        var service = new CarbonIntensityService(client);

        var result = await service.GetGenerationAsync(From, To);

        var interval = Assert.Single(result);

        Assert.Equal(From, interval.From);
        Assert.Equal(From.AddMinutes(30), interval.To);
        Assert.Equal(2, interval.GenerationMix.Count);

        Assert.Equal("wind", interval.GenerationMix[0].Fuel);
        Assert.Equal(70.0, interval.GenerationMix[0].Perc);
    }

    [Fact]
    public async Task GetGenerationAsync_EmptyData_ReturnsEmptyList()
    {
        using var client = CreateClient(
            HttpStatusCode.OK,
            """{"data": []}""");

        var service = new CarbonIntensityService(client);

        var result = await service.GetGenerationAsync(From, To);

        Assert.Empty(result);
    }

    [Fact]
    public async Task GetGenerationAsync_NullResponse_ReturnsEmptyList()
    {
        using var client = CreateClient(
            HttpStatusCode.OK,
            "null");

        var service = new CarbonIntensityService(client);

        var result = await service.GetGenerationAsync(From, To);

        Assert.Empty(result);
    }

    [Theory]
    [InlineData(HttpStatusCode.BadRequest)]
    [InlineData(HttpStatusCode.InternalServerError)]
    [InlineData(HttpStatusCode.ServiceUnavailable)]
    public async Task GetGenerationAsync_HttpError_ThrowsException(
        HttpStatusCode statusCode)
    {
        using var client = CreateClient(
            statusCode,
            """{"error": "API unavailable"}""");

        var service = new CarbonIntensityService(client);

        var exception =
            await Assert.ThrowsAsync<HttpRequestException>(() =>
                service.GetGenerationAsync(From, To));

        Assert.Equal(statusCode, exception.StatusCode);
    }

    [Fact]
    public async Task GetGenerationAsync_InvalidJson_ThrowsException()
    {
        using var client = CreateClient(
            HttpStatusCode.OK,
            "invalid json");

        var service = new CarbonIntensityService(client);

        await Assert.ThrowsAsync<System.Text.Json.JsonException>(() =>
            service.GetGenerationAsync(From, To));
    }

    [Fact]
    public async Task GetGenerationAsync_BuildsCorrectRequestUrl()
    {
        string? requestedUrl = null;

        var handler = new FakeHttpMessageHandler(request =>
        {
            requestedUrl = request.RequestUri?.AbsoluteUri;

            return new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new StringContent(
                    """{"data": []}""",
                    Encoding.UTF8,
                    "application/json")
            };
        });

        using var client = new HttpClient(handler)
        {
            BaseAddress = new Uri(
                "https://api.carbonintensity.org.uk/")
        };

        var service = new CarbonIntensityService(client);

        await service.GetGenerationAsync(
            From.ToOffset(TimeSpan.FromHours(1)),
            To.ToOffset(TimeSpan.FromHours(1)));

        Assert.Equal(
            "https://api.carbonintensity.org.uk/" +
            "generation/2026-11-30T00:00Z/2026-11-30T01:00Z",
            requestedUrl);
    }

    [Fact]
    public async Task GetGenerationAsync_CancelledRequest_ThrowsException()
    {
        using var client = CreateClient(
            HttpStatusCode.OK,
            """{"data": []}""");

        using var cancellation = new CancellationTokenSource();

        cancellation.Cancel();

        var service = new CarbonIntensityService(client);

        await Assert.ThrowsAnyAsync<OperationCanceledException>(() =>
            service.GetGenerationAsync(
                From,
                To,
                cancellation.Token));
    }
}