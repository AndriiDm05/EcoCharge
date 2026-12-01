namespace EcoCharge.Api.DTOs;

public record CreateReservationDto(
    int ChargerId,
    DateTimeOffset StartTime,
    int Hours
);