using JobTrackr.Application.Reviews.Dtos;
using JobTrackr.Application.Reviews.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace JobTrackr.Api.Controllers;

[ApiController]
[Route("api/reviews")]
public class ReviewsController : ControllerBase
{
    private readonly IReviewService _service;

    public ReviewsController(IReviewService service)
    {
        _service = service;
    }

    /// <summary>Approved reviews for the public site, with the average rating.</summary>
    [HttpGet]
    [AllowAnonymous]
    [ProducesResponseType(typeof(PublicReviewsResponse), StatusCodes.Status200OK)]
    public async Task<ActionResult<PublicReviewsResponse>> List([FromQuery] int limit = 12, CancellationToken ct = default) =>
        Ok(await _service.GetPublicAsync(limit, ct));

    /// <summary>Submit a review. It is held for moderation and not shown until approved.</summary>
    [HttpPost]
    [AllowAnonymous]
    [EnableRateLimiting("review-submit")]
    [ProducesResponseType(StatusCodes.Status202Accepted)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
    public async Task<IActionResult> Submit([FromBody] SubmitReviewRequest request, CancellationToken ct)
    {
        await _service.SubmitAsync(request, ct);
        return Accepted();
    }

    /// <summary>Whether the signed-in user can moderate reviews.</summary>
    [HttpGet("moderation/access")]
    [Authorize]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<ActionResult<object>> Access(CancellationToken ct) =>
        Ok(new { canModerate = await _service.CanModerateAsync(ct) });

    /// <summary>Every review, pending first. Moderators only.</summary>
    [HttpGet("moderation")]
    [Authorize]
    [ProducesResponseType(typeof(IReadOnlyList<ModerationReviewDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<IReadOnlyList<ModerationReviewDto>>> Moderation(CancellationToken ct) =>
        Ok(await _service.ListForModerationAsync(ct));

    /// <summary>Publish a review on the site. Moderators only.</summary>
    [HttpPost("{id:guid}/approve")]
    [Authorize]
    [ProducesResponseType(typeof(ModerationReviewDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ModerationReviewDto>> Approve(Guid id, CancellationToken ct) =>
        Ok(await _service.SetApprovalAsync(id, true, ct));

    /// <summary>Take a review off the site without deleting it. Moderators only.</summary>
    [HttpPost("{id:guid}/hide")]
    [Authorize]
    [ProducesResponseType(typeof(ModerationReviewDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ModerationReviewDto>> Hide(Guid id, CancellationToken ct) =>
        Ok(await _service.SetApprovalAsync(id, false, ct));

    /// <summary>Delete a review permanently. Moderators only.</summary>
    [HttpDelete("{id:guid}")]
    [Authorize]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await _service.DeleteAsync(id, ct);
        return NoContent();
    }
}
