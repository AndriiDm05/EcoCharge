namespace EcoCharge.Api.DTOs;

public record DailyEnergyMixDto(
    DateOnly Date,
    Dictionary<string, double> GenerationMix,
    double CleanEnergyPercentage,
    int AvailableIntervals,
    int ExpectedIntervals,
    bool IsComplete
);