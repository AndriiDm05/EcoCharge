using EcoCharge.Api.Models;
using System.Globalization;

namespace EcoCharge.Api.Services;

public class CarbonIntensityService(HttpClient httpClient)
{
    public async Task<List<GenerationInterval>> GetGenerationAsync(
        DateTimeOffset from,
        DateTimeOffset to,
        CancellationToken cancellationToken = default)
    {
        var fromDate = from.UtcDateTime.ToString(
            "yyyy-MM-ddTHH:mmZ",
            CultureInfo.InvariantCulture);

        var toDate = to.UtcDateTime.ToString(
            "yyyy-MM-ddTHH:mmZ",
            CultureInfo.InvariantCulture);

        var response = await httpClient
            .GetFromJsonAsync<GenerationResponse>(
                $"generation/{fromDate}/{toDate}",
                cancellationToken);

        return response?.Data ?? [];
    }
}