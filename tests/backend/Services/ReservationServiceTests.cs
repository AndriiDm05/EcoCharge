using EcoCharge.Api.DTOs;
using EcoCharge.Api.Services;
using EcoCharge.Tests.Helpers;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace EcoCharge.Tests.Services;

public class ReservationServiceTests(
    ReservationDatabaseFixture fixture)
    : IClassFixture<ReservationDatabaseFixture>,
      IAsyncLifetime
{
    private readonly Guid _userId = Guid.NewGuid();
    private readonly Guid _otherUserId = Guid.NewGuid();

    private readonly DateTimeOffset _startTime =
        DateTimeOffset.UtcNow.Date.AddDays(2);

    private static readonly CancellationToken Ct =
        CancellationToken.None;

    public async Task InitializeAsync()
    {
        await using var context = fixture.CreateContext();

        await context.Reservations.ExecuteDeleteAsync();
    }

    public async Task DisposeAsync()
    {
        await using var context = fixture.CreateContext();

        await context.Reservations.ExecuteDeleteAsync();
    }

    [Fact]
    public async Task CreateAsync_ValidRequest_CreatesReservation()
    {
        await using var context = fixture.CreateContext();

        var service = new ReservationService(context);

        var result = await service.CreateAsync(
            _userId,
            new CreateReservationDto(1, _startTime, 3),
            Ct);

        Assert.True(result.Id > 0);
        Assert.Equal(1, result.ChargerId);
        Assert.Equal(_startTime, result.StartTime);
        Assert.Equal(_startTime.AddHours(3), result.EndTime);
        Assert.False(result.IsCancelled);

        await using var verificationContext =
            fixture.CreateContext();

        var saved = await verificationContext.Reservations
            .SingleAsync(x => x.Id == result.Id);

        Assert.Equal(_userId, saved.UserId);
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(0)]
    [InlineData(7)]
    public async Task CreateAsync_InvalidDuration_ThrowsException(
        int hours)
    {
        await using var context = fixture.CreateContext();

        var service = new ReservationService(context);

        await Assert.ThrowsAsync<ArgumentException>(() =>
            service.CreateAsync(
                _userId,
                new CreateReservationDto(1, _startTime, hours),
                Ct));
    }

    [Fact]
    public async Task CreateAsync_PastStart_ThrowsException()
    {
        await using var context = fixture.CreateContext();

        var service = new ReservationService(context);

        await Assert.ThrowsAsync<ArgumentException>(() =>
            service.CreateAsync(
                _userId,
                new CreateReservationDto(
                    1,
                    DateTimeOffset.UtcNow.AddHours(-1),
                    2),
                Ct));
    }

    [Fact]
    public async Task CreateAsync_UnknownCharger_ThrowsException()
    {
        await using var context = fixture.CreateContext();

        var service = new ReservationService(context);

        await Assert.ThrowsAsync<KeyNotFoundException>(() =>
            service.CreateAsync(
                _userId,
                new CreateReservationDto(999, _startTime, 2),
                Ct));
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(0)]
    [InlineData(1)]
    public async Task CreateAsync_OverlappingReservation_IsRejected(
        int offsetHours)
    {
        await using var context = fixture.CreateContext();

        var service = new ReservationService(context);

        await service.CreateAsync(
            _userId,
            new CreateReservationDto(1, _startTime, 2),
            Ct);

        await Assert.ThrowsAsync<InvalidOperationException>(() =>
            service.CreateAsync(
                _otherUserId,
                new CreateReservationDto(
                    1,
                    _startTime.AddHours(offsetHours),
                    2),
                Ct));
    }

    [Fact]
    public async Task CreateAsync_DifferentChargers_AllowsOverlap()
    {
        await using var context = fixture.CreateContext();

        var service = new ReservationService(context);

        var first = await service.CreateAsync(
            _userId,
            new CreateReservationDto(1, _startTime, 2),
            Ct);

        var second = await service.CreateAsync(
            _otherUserId,
            new CreateReservationDto(2, _startTime, 2),
            Ct);

        Assert.NotEqual(first.ChargerId, second.ChargerId);
        Assert.Equal(first.StartTime, second.StartTime);
        Assert.Equal(2, await context.Reservations.CountAsync());
    }

    [Fact]
    public async Task CreateAsync_AdjacentReservations_AreAllowed()
    {
        await using var context = fixture.CreateContext();

        var service = new ReservationService(context);

        var first = await service.CreateAsync(
            _userId,
            new CreateReservationDto(1, _startTime, 2),
            Ct);

        var second = await service.CreateAsync(
            _otherUserId,
            new CreateReservationDto(
                1,
                _startTime.AddHours(2),
                2),
            Ct);

        Assert.Equal(first.EndTime, second.StartTime);
    }

    [Fact]
    public async Task GetReservationsAsync_ReturnsOnlyOwnReservations()
    {
        await using var context = fixture.CreateContext();

        var service = new ReservationService(context);

        var own = await service.CreateAsync(
            _userId,
            new CreateReservationDto(1, _startTime, 2),
            Ct);

        await service.CreateAsync(
            _otherUserId,
            new CreateReservationDto(2, _startTime, 2),
            Ct);

        var result = await service.GetReservationsAsync(
            _userId, Ct);

        Assert.Equal(own.Id, Assert.Single(result).Id);
    }

    [Fact]
    public async Task CancelAsync_OwnReservation_ReturnsTrue()
    {
        await using var context = fixture.CreateContext();

        var service = new ReservationService(context);

        var reservation = await service.CreateAsync(
            _userId,
            new CreateReservationDto(1, _startTime, 2),
            Ct);

        var cancelled = await service.CancelAsync(
            reservation.Id,
            _userId,
            Ct);

        Assert.True(cancelled);

        var result = await service.GetReservationsAsync(
            _userId, Ct);

        Assert.True(Assert.Single(result).IsCancelled);
    }

    [Fact]
    public async Task CancelAsync_OtherUsersReservation_ReturnsFalse()
    {
        await using var context = fixture.CreateContext();

        var service = new ReservationService(context);

        var reservation = await service.CreateAsync(
            _userId,
            new CreateReservationDto(1, _startTime, 2),
            Ct);

        var cancelled = await service.CancelAsync(
            reservation.Id,
            _otherUserId,
            Ct);

        Assert.False(cancelled);

        var result = await service.GetReservationsAsync(
            _userId, Ct);

        Assert.False(Assert.Single(result).IsCancelled);
    }

    [Fact]
    public async Task CreateAsync_CancelledReservation_AllowsRebooking()
    {
        await using var context = fixture.CreateContext();

        var service = new ReservationService(context);

        var first = await service.CreateAsync(
            _userId,
            new CreateReservationDto(1, _startTime, 2),
            Ct);

        await service.CancelAsync(first.Id, _userId, Ct);

        var second = await service.CreateAsync(
            _otherUserId,
            new CreateReservationDto(1, _startTime, 2),
            Ct);

        Assert.NotEqual(first.Id, second.Id);
        Assert.False(second.IsCancelled);
    }

    [Fact]
    public async Task GetCalendarAsync_ExcludesCancelledReservations()
    {
        await using var context = fixture.CreateContext();

        var service = new ReservationService(context);

        var first = await service.CreateAsync(
            _userId,
            new CreateReservationDto(1, _startTime, 2),
            Ct);

        var second = await service.CreateAsync(
            _otherUserId,
            new CreateReservationDto(2, _startTime, 2),
            Ct);

        await service.CancelAsync(first.Id, _userId, Ct);

        var result = await service.GetCalendarAsync(null, Ct);

        Assert.Equal(second.Id, Assert.Single(result).Id);
    }

    [Fact]
    public async Task GetCalendarAsync_FiltersByCharger()
    {
        await using var context = fixture.CreateContext();

        var service = new ReservationService(context);

        await service.CreateAsync(
            _userId,
            new CreateReservationDto(1, _startTime, 2),
            Ct);

        await service.CreateAsync(
            _otherUserId,
            new CreateReservationDto(2, _startTime, 2),
            Ct);

        var result = await service.GetCalendarAsync(1, Ct);

        Assert.Equal(1, Assert.Single(result).ChargerId);
    }

    [Fact]
    public async Task CreateAsync_ConcurrentRequests_OnlyOneSucceeds()
    {
        async Task<bool> TryCreate(Guid userId)
        {
            await using var context = fixture.CreateContext();

            var service = new ReservationService(context);

            try
            {
                await service.CreateAsync(
                    userId,
                    new CreateReservationDto(1, _startTime, 2),
                    Ct);

                return true;
            }
            catch (InvalidOperationException ex)
                when (ex.Message ==
                    "The selected charger is already reserved for this period.")
            {
                return false;
            }
        }

        var results = await Task.WhenAll(
            TryCreate(_userId),
            TryCreate(_otherUserId));

        Assert.Single(results, x => x);
        Assert.Single(results, x => !x);

        await using var context = fixture.CreateContext();

        Assert.Equal(
            1,
            await context.Reservations.CountAsync());
    }
}