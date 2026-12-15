using JobTrackr.Application.Reviews.Dtos;

namespace JobTrackr.Application.Reviews.Services;

public interface IReviewService
{
    /// <summary>Stores a review for moderation. It is not public until approved.</summary>
    Task SubmitAsync(SubmitReviewRequest request, CancellationToken ct = default);

    /// <summary>Approved reviews, newest first, with the average over all approved reviews.</summary>
    Task<PublicReviewsResponse> GetPublicAsync(int limit = 12, CancellationToken ct = default);

    /// <summary>Whether the signed-in user may moderate reviews.</summary>
    Task<bool> CanModerateAsync(CancellationToken ct = default);

    /// <summary>Every review, pending first. Moderators only.</summary>
    Task<IReadOnlyList<ModerationReviewDto>> ListForModerationAsync(CancellationToken ct = default);

    /// <summary>Publishes or hides a review. Moderators only.</summary>
    Task<ModerationReviewDto> SetApprovalAsync(Guid id, bool approved, CancellationToken ct = default);

    /// <summary>Deletes a review. Moderators only.</summary>
    Task DeleteAsync(Guid id, CancellationToken ct = default);
}
