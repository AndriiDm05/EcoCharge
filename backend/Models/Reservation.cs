namespace EcoCharge.Api.Models;

public class Reservation
{
    public int Id { get; set; }

    public int ChargerId { get; set; }

    public Charger Charger { get; set; } = null!;

    public Guid UserId { get; set; }

    public DateTimeOffset StartTime { get; set; }

    public DateTimeOffset EndTime { get; set; }

    public DateTimeOffset CreatedAt { get; set; }

    public bool IsCancelled { get; set; }
}