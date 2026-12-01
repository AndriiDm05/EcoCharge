using EcoCharge.Api.Data;
using EcoCharge.Api.DTOs;
using EcoCharge.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace EcoCharge.Api.Services;

public class ReservationService(AppDbContext dbContext)
{
    public async Task<List<ReservationDto>> GetReservationsAsync(
        Guid userId,
        CancellationToken cancellationToken)
    {
        return await dbContext.Reservations
            .AsNoTracking()
            .Where(x => x.UserId == userId)
            .OrderByDescending(x => x.StartTime)
            .Select(x => new ReservationDto(
                x.Id,
                x.ChargerId,
                x.Charger.Name,
                x.Charger.Location,
                x.StartTime,
                x.EndTime,
                x.CreatedAt,
                x.IsCancelled))
            .ToListAsync(cancellationToken);
    }

    public async Task<List<CalendarReservationDto>> GetCalendarAsync(
        int? chargerId,
        CancellationToken cancellationToken)
    {
        var query = dbContext.Reservations
            .AsNoTracking()
            .Where(x => !x.IsCancelled);

        if (chargerId.HasValue)
        {
            query = query.Where(
                x => x.ChargerId == chargerId.Value);
        }

        return await query
            .OrderBy(x => x.StartTime)
            .Select(x => new CalendarReservationDto(
                x.Id,
                x.ChargerId,
                x.Charger.Name,
                x.StartTime,
                x.EndTime))
            .ToListAsync(cancellationToken);
    }

    public async Task<ReservationDto> CreateAsync(
        Guid userId,
        CreateReservationDto request,
        CancellationToken cancellationToken)
    {
        if (request.Hours is < 1 or > 6)
        {
            throw new ArgumentException(
                "Charging duration must be between 1 and 6 hours.");
        }

        var startTime = request.StartTime.ToUniversalTime();
        var endTime = startTime.AddHours(request.Hours);

        if (startTime < DateTimeOffset.UtcNow)
        {
            throw new ArgumentException(
                "Reservation cannot start in the past.");
        }

        await using var transaction =
            await dbContext.Database.BeginTransactionAsync(
                System.Data.IsolationLevel.ReadCommitted,
                cancellationToken);

        // Serialize reservation creation for the same charger.
        await dbContext.Database.ExecuteSqlInterpolatedAsync(
            $"SELECT pg_advisory_xact_lock(1001, {request.ChargerId})",
            cancellationToken);

        var charger = await dbContext.Chargers
            .FirstOrDefaultAsync(
                x => x.Id == request.ChargerId,
                cancellationToken);

        if (charger is null)
        {
            throw new KeyNotFoundException(
                "Charger not found.");
        }

        if (startTime < DateTimeOffset.UtcNow)
        {
            throw new ArgumentException(
                "Reservation cannot start in the past.");
        }

        var hasOverlap = await dbContext.Reservations
            .AnyAsync(x =>
                x.ChargerId == request.ChargerId &&
                !x.IsCancelled &&
                x.StartTime < endTime &&
                x.EndTime > startTime,
                cancellationToken);

        if (hasOverlap)
        {
            throw new InvalidOperationException(
                "The selected charger is already reserved for this period.");
        }

        var reservation = new Reservation
        {
            ChargerId = charger.Id,
            UserId = userId,
            StartTime = startTime,
            EndTime = endTime,
            CreatedAt = DateTimeOffset.UtcNow,
            IsCancelled = false
        };

        dbContext.Reservations.Add(reservation);

        await dbContext.SaveChangesAsync(cancellationToken);

        await transaction.CommitAsync(cancellationToken);

        return new ReservationDto(
            reservation.Id,
            charger.Id,
            charger.Name,
            charger.Location,
            reservation.StartTime,
            reservation.EndTime,
            reservation.CreatedAt,
            reservation.IsCancelled);
    }

    public async Task<bool> CancelAsync(
        int reservationId,
        Guid userId,
        CancellationToken cancellationToken)
    {
        var reservation = await dbContext.Reservations
            .FirstOrDefaultAsync(x =>
                x.Id == reservationId &&
                x.UserId == userId &&
                !x.IsCancelled,
                cancellationToken);

        if (reservation is null)
        {
            return false;
        }

        reservation.IsCancelled = true;

        await dbContext.SaveChangesAsync(cancellationToken);

        return true;
    }
}