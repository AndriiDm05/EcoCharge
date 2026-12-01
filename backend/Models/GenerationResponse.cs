namespace EcoCharge.Api.Models;

public class GenerationResponse
{
    public List<GenerationInterval> Data { get; set; } = [];
}

public class GenerationInterval
{
    public DateTimeOffset From { get; set; }

    public DateTimeOffset To { get; set; }

    public List<GenerationFuel> GenerationMix { get; set; } = [];
}

public class GenerationFuel
{
    public string Fuel { get; set; } = string.Empty;

    public double Perc { get; set; }
}