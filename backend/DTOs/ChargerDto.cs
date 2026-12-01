namespace EcoCharge.Api.DTOs;

public record ChargerDto(
    int Id,
    string Name,
    string Location,
    int PowerKw
);