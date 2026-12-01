namespace EcoCharge.Api.DTOs;

public record ChargingWindowDto(
    DateTimeOffset From,
    DateTimeOffset To,
    int Hours,
    double CleanEnergyPercentage
);