namespace EcoCharge.Api.DTOs;

public record CalendarReservationDto(
    int Id,
    int ChargerId,
    string ChargerName,
    DateTimeOffset StartTime,
    DateTimeOffset EndTime
);