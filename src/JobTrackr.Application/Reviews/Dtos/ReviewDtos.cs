namespace JobTrackr.Application.Reviews.Dtos;

/// <summary>Body of POST /api/reviews.</summary>
/// <param name="Website">Honeypot. Hidden from people; bots fill it in. Any value means the review is discarded.</param>
public record SubmitReviewRequest(string Name, string? Role, int Rating, string Comment, string? Website = null);

/// <summary>A review as shown on the public site.</summary>
public record PublicReviewDto(Guid Id, string Name, string? Role, int Rating, string Comment, DateTime CreatedAt);

/// <summary>Approved reviews plus the aggregate shown above them.</summary>
/// <param name="RatingCounts">Approved reviews per star level: index 0 is 1 star, index 4 is 5 stars.</param>
public record PublicReviewsResponse(
    double AverageRating,
    int Count,
    IReadOnlyList<int> RatingCounts,
    IReadOnlyList<PublicReviewDto> Reviews);

/// <summary>A review as seen by a moderator, including unapproved ones.</summary>
public record ModerationReviewDto(
    Guid Id,
    string Name,
    string? Role,
    int Rating,
    string Comment,
    bool IsApproved,
    DateTime CreatedAt,
    DateTime? ApprovedAt);
