using EcoCharge.Api.Models;
using EcoCharge.Api.Services;
using Xunit;

namespace EcoCharge.Tests.Services;

public class EnergyServiceTests
{
    private readonly EnergyService _service = new();

    private static readonly DateOnly TestDate =
        new(2026, 11, 30);

    private static readonly DateTimeOffset DayStart =
        EnergyService.GetDayStart(TestDate);

    private static GenerationInterval CreateInterval(
        DateTimeOffset from,
        double cleanPercentage)
    {
        return new GenerationInterval
        {
            From = from,
            To = from.AddMinutes(30),
            GenerationMix = new List<GenerationFuel>
            {
                new()
                {
                    Fuel = "wind",
                    Perc = cleanPercentage
                },
                new()
                {
                    Fuel = "gas",
                    Perc = 100 - cleanPercentage
                }
            }
        };
    }

    [Fact]
    public void CalculateDailyMix_ReturnsCorrectAverage()
    {
        var intervals = new[]
        {
            CreateInterval(DayStart, 60),
            CreateInterval(DayStart.AddMinutes(30), 80)
        };

        var result = _service.CalculateDailyMix(
            intervals, TestDate, 1);

        var day = Assert.Single(result);

        Assert.Equal(70.0, day.GenerationMix["wind"]);
        Assert.Equal(30.0, day.GenerationMix["gas"]);
        Assert.Equal(70.0, day.CleanEnergyPercentage);
        Assert.Equal(2, day.AvailableIntervals);
        Assert.Equal(48, day.ExpectedIntervals);
        Assert.False(day.IsComplete);
    }

    [Fact]
    public void CalculateDailyMix_RecognizesAllCleanFuels()
    {
        var interval = new GenerationInterval
        {
            From = DayStart,
            To = DayStart.AddMinutes(30),
            GenerationMix = new List<GenerationFuel>
            {
                new() { Fuel = "biomass", Perc = 10 },
                new() { Fuel = "nuclear", Perc = 20 },
                new() { Fuel = "hydro", Perc = 5 },
                new() { Fuel = "wind", Perc = 25 },
                new() { Fuel = "solar", Perc = 15 },
                new() { Fuel = "gas", Perc = 20 },
                new() { Fuel = "coal", Perc = 5 }
            }
        };

        var result = _service.CalculateDailyMix(
            new[] { interval }, TestDate, 1);

        Assert.Equal(75.0, Assert.Single(result)
            .CleanEnergyPercentage);
    }

    [Fact]
    public void CalculateDailyMix_CompleteDay_IsComplete()
    {
        var intervals = Enumerable.Range(0, 48)
            .Select(i => CreateInterval(
                DayStart.AddMinutes(i * 30), 65))
            .ToList();

        var result = _service.CalculateDailyMix(
            intervals, TestDate, 1);

        var day = Assert.Single(result);

        Assert.True(day.IsComplete);
        Assert.Equal(48, day.AvailableIntervals);
        Assert.Equal(65.0, day.CleanEnergyPercentage);
    }

    [Fact]
    public void CalculateDailyMix_NoData_ReturnsIncompleteDays()
    {
        var result = _service.CalculateDailyMix(
            Array.Empty<GenerationInterval>(),
            TestDate,
            3);

        Assert.Equal(3, result.Count);

        Assert.All(result, day =>
        {
            Assert.False(day.IsComplete);
            Assert.Empty(day.GenerationMix);
            Assert.Equal(0, day.AvailableIntervals);
            Assert.Equal(0.0, day.CleanEnergyPercentage);
        });
    }

    [Fact]
    public void CalculateDailyMix_IgnoresDuplicateIntervals()
    {
        var intervals = new[]
        {
            CreateInterval(DayStart, 60),
            CreateInterval(DayStart, 60),
            CreateInterval(DayStart.AddMinutes(30), 80)
        };

        var result = _service.CalculateDailyMix(
            intervals, TestDate, 1);

        var day = Assert.Single(result);

        Assert.Equal(2, day.AvailableIntervals);
        Assert.Equal(70.0, day.CleanEnergyPercentage);
    }

    [Fact]
    public void CalculateDailyMix_SeparatesDifferentDays()
    {
        var intervals = new[]
        {
            CreateInterval(DayStart, 40),
            CreateInterval(DayStart.AddDays(1), 80)
        };

        var result = _service.CalculateDailyMix(
            intervals, TestDate, 2);

        Assert.Equal(2, result.Count);
        Assert.Equal(40.0, result[0].CleanEnergyPercentage);
        Assert.Equal(80.0, result[1].CleanEnergyPercentage);
    }

    [Fact]
    public void FindBestWindow_ReturnsHighestAverage()
    {
        var intervals = new[]
        {
            CreateInterval(DayStart, 20),
            CreateInterval(DayStart.AddMinutes(30), 40),
            CreateInterval(DayStart.AddHours(1), 90),
            CreateInterval(DayStart.AddMinutes(90), 80),
            CreateInterval(DayStart.AddHours(2), 30)
        };

        var result = _service.FindBestWindow(
            intervals,
            1,
            DayStart,
            DayStart.AddDays(1));

        Assert.NotNull(result);
        Assert.Equal(DayStart.AddHours(1), result.From);
        Assert.Equal(DayStart.AddHours(2), result.To);
        Assert.Equal(85.0, result.CleanEnergyPercentage);
        Assert.Equal(1, result.Hours);
    }

    [Fact]
    public void FindBestWindow_AllowsCrossingMidnight()
    {
        var start = DayStart.AddHours(23);

        var intervals = new[]
        {
            CreateInterval(start, 70),
            CreateInterval(start.AddMinutes(30), 80),
            CreateInterval(start.AddHours(1), 90),
            CreateInterval(start.AddMinutes(90), 100)
        };

        var result = _service.FindBestWindow(
            intervals,
            2,
            DayStart,
            DayStart.AddDays(2));

        Assert.NotNull(result);
        Assert.Equal(start, result.From);
        Assert.Equal(start.AddHours(2), result.To);
        Assert.Equal(85.0, result.CleanEnergyPercentage);
    }

    [Fact]
    public void FindBestWindow_RejectsNonContinuousIntervals()
    {
        var intervals = new[]
        {
            CreateInterval(DayStart, 90),
            CreateInterval(DayStart.AddHours(1), 95)
        };

        var result = _service.FindBestWindow(
            intervals,
            1,
            DayStart,
            DayStart.AddDays(1));

        Assert.Null(result);
    }

    [Fact]
    public void FindBestWindow_InsufficientData_ReturnsNull()
    {
        var intervals = new[]
        {
            CreateInterval(DayStart, 80)
        };

        var result = _service.FindBestWindow(
            intervals,
            3,
            DayStart,
            DayStart.AddDays(1));

        Assert.Null(result);
    }

    [Fact]
    public void FindBestWindow_EqualAverages_SelectsEarliest()
    {
        var intervals = Enumerable.Range(0, 4)
            .Select(i => CreateInterval(
                DayStart.AddMinutes(i * 30), 80))
            .ToList();

        var result = _service.FindBestWindow(
            intervals,
            1,
            DayStart,
            DayStart.AddDays(1));

        Assert.NotNull(result);
        Assert.Equal(DayStart, result.From);
        Assert.Equal(80.0, result.CleanEnergyPercentage);
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(0)]
    [InlineData(7)]
    [InlineData(24)]
    public void FindBestWindow_InvalidDuration_ThrowsException(
        int hours)
    {
        Assert.Throws<ArgumentOutOfRangeException>(() =>
            _service.FindBestWindow(
                Array.Empty<GenerationInterval>(),
                hours,
                DayStart,
                DayStart.AddDays(1)));
    }

    [Theory]
    [InlineData(1)]
    [InlineData(2)]
    [InlineData(3)]
    [InlineData(4)]
    [InlineData(5)]
    [InlineData(6)]
    public void FindBestWindow_ValidDuration_ReturnsCorrectLength(
        int hours)
    {
        var intervals = Enumerable.Range(0, 12)
            .Select(i => CreateInterval(
                DayStart.AddMinutes(i * 30), 75))
            .ToList();

        var result = _service.FindBestWindow(
            intervals,
            hours,
            DayStart,
            DayStart.AddDays(1));

        Assert.NotNull(result);
        Assert.Equal(hours, result.Hours);
        Assert.Equal(
            TimeSpan.FromHours(hours),
            result.To - result.From);
    }

    [Theory]
    [InlineData(2026, 3, 29, 46)]
    [InlineData(2026, 10, 25, 50)]
    public void CalculateDailyMix_HandlesDaylightSavingTime(
        int year,
        int month,
        int day,
        int expectedIntervals)
    {
        var date = new DateOnly(year, month, day);

        var result = _service.CalculateDailyMix(
            Array.Empty<GenerationInterval>(),
            date,
            1);

        Assert.Equal(
            expectedIntervals,
            Assert.Single(result).ExpectedIntervals);
    }
}