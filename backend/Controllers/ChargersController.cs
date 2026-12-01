using EcoCharge.Api.Data;
using EcoCharge.Api.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EcoCharge.Api.Controllers;

[ApiController]
[Route("api/chargers")]
public class ChargersController(
    AppDbContext dbContext) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetChargers(
        CancellationToken cancellationToken)
    {
        var chargers = await dbContext.Chargers
            .AsNoTracking()
            .OrderBy(x => x.Id)
            .Select(x => new ChargerDto(
                x.Id,
                x.Name,
                x.Location,
                x.PowerKw))
            .ToListAsync(cancellationToken);

        return Ok(chargers);
    }
}