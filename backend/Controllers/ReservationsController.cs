using EcoCharge.Api.DTOs;
using EcoCharge.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace EcoCharge.Api.Controllers;

[ApiController]
[Route("api/reservations")]
public class ReservationsController(
    ReservationService reservationService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetReservations(
        [FromHeader(Name = "X-User-Id")] Guid userId,
        CancellationToken cancellationToken)
    {
        if (userId == Guid.Empty)
        {
            return BadRequest(new
            {
                message = "A valid user identifier is required."
            });
        }

        var reservations = await reservationService
            .GetReservationsAsync(userId, cancellationToken);

        return Ok(reservations);
    }

    [HttpGet("calendar")]
    public async Task<IActionResult> GetCalendar(
        [FromQuery] int? chargerId,
        CancellationToken cancellationToken)
    {
        var reservations = await reservationService
            .GetCalendarAsync(chargerId, cancellationToken);

        return Ok(reservations);
    }

    [HttpPost]
    public async Task<IActionResult> CreateReservation(
        [FromHeader(Name = "X-User-Id")] Guid userId,
        [FromBody] CreateReservationDto request,
        CancellationToken cancellationToken)
    {
        if (userId == Guid.Empty)
        {
            return BadRequest(new
            {
                message = "A valid user identifier is required."
            });
        }

        try
        {
            var reservation = await reservationService
                .CreateAsync(
                    userId,
                    request,
                    cancellationToken);

            return StatusCode(
                StatusCodes.Status201Created,
                reservation);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new
            {
                message = ex.Message
            });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new
            {
                message = ex.Message
            });
        }
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> CancelReservation(
        int id,
        [FromHeader(Name = "X-User-Id")] Guid userId,
        CancellationToken cancellationToken)
    {
        if (userId == Guid.Empty)
        {
            return BadRequest(new
            {
                message = "A valid user identifier is required."
            });
        }

        var cancelled = await reservationService
            .CancelAsync(id, userId, cancellationToken);

        if (!cancelled)
        {
            return NotFound(new
            {
                message = "Reservation not found."
            });
        }

        return NoContent();
    }
}