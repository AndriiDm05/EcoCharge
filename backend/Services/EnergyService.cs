using EcoCharge.Api.DTOs;
using EcoCharge.Api.Models;

namespace EcoCharge.Api.Services;

public class EnergyService
{
    private static readonly HashSet<string> CleanFuels =
        new(StringComparer.OrdinalIgnoreCase)
        {
            "biomass",
            "nuclear",
            "hydro",
            "wind",
            "solar"
        };

    private static readonly TimeZoneInfo UkTimeZone =
        TimeZoneInfo.FindSystemTimeZoneById("Europe/London");

    public static DateOnly GetUkToday()
    {
        var ukNow = TimeZoneInfo.ConvertTime(
            DateTimeOffset.UtcNow,
            UkTimeZone);

        return DateOnly.FromDateTime(ukNow.DateTime);
    }

    public static DateTimeOffset GetDayStart(DateOnly date)
    {
        var localDate = date.ToDateTime(TimeOnly.MinValue);

        return new DateTimeOffset(
            TimeZoneInfo.ConvertTimeToUtc(localDate, UkTimeZone),
            TimeSpan.Zero);
    }

    private static double GetCleanEnergy(
        GenerationInterval interval)
    {
        return interval.GenerationMix
            .Where(fuel => CleanFuels.Contains(fuel.Fuel))
            .Sum(fuel => fuel.Perc);
    }

    private static List<GenerationInterval> NormalizeIntervals(
        IEnumerable<GenerationInterval> intervals)
    {
        return intervals
            .Where(x =>
                x.To - x.From == TimeSpan.FromMinutes(30) &&
                x.GenerationMix.Count > 0)
            .DistinctBy(x => x.From)
            .OrderBy(x => x.From)
            .ToList();
    }

    public List<DailyEnergyMixDto> CalculateDailyMix(
        IEnumerable<GenerationInterval> intervals,
        DateOnly startDate,
        int days = 3)
    {
        var normalized = NormalizeIntervals(intervals);
        var result = new List<DailyEnergyMixDto>();

        for (int i = 0; i < days; i++)
        {
            var date = startDate.AddDays(i);
            var from = GetDayStart(date);
            var to = GetDayStart(date.AddDays(1));

            var dailyIntervals = normalized
                .Where(x => x.From >= from && x.To <= to)
                .ToList();

            var expectedIntervals =
                (int)((to - from).TotalMinutes / 30);

            var mix = dailyIntervals
                .SelectMany(x => x.GenerationMix)
                .GroupBy(x => x.Fuel)
                .ToDictionary(
                    group => group.Key,
                    group => Math.Round(
                        group.Sum(x => x.Perc) /
                        dailyIntervals.Count, 2));

            var cleanEnergy = dailyIntervals.Count > 0
                ? dailyIntervals.Average(GetCleanEnergy)
                : 0;

            result.Add(new DailyEnergyMixDto(
                date,
                mix,
                Math.Round(cleanEnergy, 2),
                dailyIntervals.Count,
                expectedIntervals,
                dailyIntervals.Count == expectedIntervals
            ));
        }

        return result;
    }

    public ChargingWindowDto? FindBestWindow(
        IEnumerable<GenerationInterval> intervals,
        int hours,
        DateTimeOffset from,
        DateTimeOffset to)
    {
        if (hours is < 1 or > 6)
        {
            throw new ArgumentOutOfRangeException(nameof(hours));
        }

        var ordered = NormalizeIntervals(intervals)
            .Where(x => x.From >= from && x.To <= to)
            .ToList();

        int requiredIntervals = hours * 2;

        if (ordered.Count < requiredIntervals)
        {
            return null;
        }

        ChargingWindowDto? bestWindow = null;
        double bestAverage = -1;

        for (int i = 0;
             i <= ordered.Count - requiredIntervals;
             i++)
        {
            var window = ordered
                .Skip(i)
                .Take(requiredIntervals)
                .ToList();

            bool isContinuous = true;

            for (int j = 1; j < window.Count; j++)
            {
                if (window[j - 1].To != window[j].From)
                {
                    isContinuous = false;
                    break;
                }
            }

            if (!isContinuous)
            {
                continue;
            }

            var average = window.Average(GetCleanEnergy);

            if (average > bestAverage)
            {
                bestAverage = average;

                bestWindow = new ChargingWindowDto(
                    window.First().From,
                    window.Last().To,
                    hours,
                    Math.Round(average, 2)
                );
            }
        }

        return bestWindow;
    }
}