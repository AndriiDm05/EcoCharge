namespace EcoCharge.Api.DTOs;

public record ReservationDto(
    int Id,
    int ChargerId,
    string ChargerName,
    string Location,
    DateTimeOffset StartTime,
    DateTimeOffset EndTime,
    DateTimeOffset CreatedAt,
    bool IsCancelled
);