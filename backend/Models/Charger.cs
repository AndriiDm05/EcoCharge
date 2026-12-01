namespace EcoCharge.Api.Models;

public class Charger
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Location { get; set; } = string.Empty;

    public int PowerKw { get; set; }

    public List<Reservation> Reservations { get; set; } = [];
}