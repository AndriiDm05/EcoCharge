using EcoCharge.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace EcoCharge.Api.Controllers;

[ApiController]
[Route("api/energy")]
public class EnergyController(
    CarbonIntensityService carbonIntensityService,
    EnergyService energyService) : ControllerBase
{
    [HttpGet("mix")]
    public async Task<IActionResult> GetDailyMix(
        CancellationToken cancellationToken)
    {
        var today = EnergyService.GetUkToday();

        var from = EnergyService.GetDayStart(today);
        var to = EnergyService.GetDayStart(today.AddDays(3));

        try
        {
            var intervals = await carbonIntensityService
                .GetGenerationAsync(from, to, cancellationToken);

            var result = energyService
                .CalculateDailyMix(intervals, today);

            return Ok(result);
        }
        catch (Exception ex) when (
            ex is HttpRequestException or System.Text.Json.JsonException ||
            ex is OperationCanceledException &&
            !cancellationToken.IsCancellationRequested)
        {
            return EnergyUnavailable();
        }
    }

    [HttpGet("best-window")]
    public async Task<IActionResult> GetBestWindow(
        [FromQuery] int hours,
        CancellationToken cancellationToken)
    {
        if (hours is < 1 or > 6)
        {
            return BadRequest(new
            {
                message = "Charging duration must be between 1 and 6 hours."
            });
        }

        var tomorrow = EnergyService.GetUkToday().AddDays(1);

        var from = EnergyService.GetDayStart(tomorrow);
        var to = EnergyService.GetDayStart(tomorrow.AddDays(2));

        try
        {
            var intervals = await carbonIntensityService
                .GetGenerationAsync(from, to, cancellationToken);

            var result = energyService.FindBestWindow(
                intervals, hours, from, to);

            if (result is null)
            {
                return NotFound(new
                {
                    message = "Not enough continuous forecast data."
                });
            }

            return Ok(result);
        }
        catch (Exception ex) when (
            ex is HttpRequestException or System.Text.Json.JsonException ||
            ex is OperationCanceledException &&
            !cancellationToken.IsCancellationRequested)
        {
            return EnergyUnavailable();
        }
    }

    private IActionResult EnergyUnavailable()
    {
        return Problem(
            title: "Energy data is temporarily unavailable.",
            statusCode: StatusCodes.Status503ServiceUnavailable);
    }
}