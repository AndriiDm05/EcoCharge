using EcoCharge.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace EcoCharge.Api.Data;

public class AppDbContext(
    DbContextOptions<AppDbContext> options)
    : DbContext(options)
{
    public DbSet<Charger> Chargers => Set<Charger>();

    public DbSet<Reservation> Reservations => Set<Reservation>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Charger>()
            .Property(x => x.Name)
            .HasMaxLength(100)
            .IsRequired();

        modelBuilder.Entity<Charger>()
            .Property(x => x.Location)
            .HasMaxLength(200)
            .IsRequired();

        modelBuilder.Entity<Reservation>()
            .HasOne(x => x.Charger)
            .WithMany(x => x.Reservations)
            .HasForeignKey(x => x.ChargerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Reservation>()
            .HasIndex(x => new
            {
                x.ChargerId,
                x.StartTime,
                x.EndTime
            });

        modelBuilder.Entity<Reservation>()
            .HasIndex(x => x.UserId);

        modelBuilder.Entity<Charger>().HasData(
            new Charger
            {
                Id = 1,
                Name = "EcoCharge London Central",
                Location = "London, UK",
                PowerKw = 150
            },
            new Charger
            {
                Id = 2,
                Name = "EcoCharge Manchester",
                Location = "Manchester, UK",
                PowerKw = 120
            },
            new Charger
            {
                Id = 3,
                Name = "EcoCharge Birmingham",
                Location = "Birmingham, UK",
                PowerKw = 100
            }
        );
    }
}