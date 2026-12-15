using FluentValidation;
using JobTrackr.Application.Common.Exceptions;
using JobTrackr.Application.Common.Interfaces;
using JobTrackr.Application.Reviews.Dtos;
using JobTrackr.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using ValidationException = JobTrackr.Application.Common.Exceptions.ValidationException;

namespace JobTrackr.Application.Reviews.Services;

public class ReviewService : IReviewService
{
    private const int MaxPublicLimit = 50;

    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;
    private readonly IReviewModerators _moderators;
    private readonly IValidator<SubmitReviewRequest> _validator;

    public ReviewService(
        IApplicationDbContext db,
        ICurrentUserService currentUser,
        IReviewModerators moderators,
        IValidator<SubmitReviewRequest> validator)
    {
        _db = db;
        _currentUser = currentUser;
        _moderators = moderators;
        _validator = validator;
    }

    public async Task SubmitAsync(SubmitReviewRequest request, CancellationToken ct = default)
    {
        // Honeypot filled in: almost certainly a bot. Accept quietly so it learns nothing.
        if (!string.IsNullOrWhiteSpace(request.Website)) return;

        var validation = await _validator.ValidateAsync(request, ct);
        if (!validation.IsValid) throw new ValidationException(validation.Errors);

        _db.Reviews.Add(new Review
        {
            Name = request.Name.Trim(),
            Role = string.IsNullOrWhiteSpace(request.Role) ? null : request.Role.Trim(),
            Rating = request.Rating,
            Comment = request.Comment.Trim(),
            IsApproved = false,
            UserId = _currentUser.IsAuthenticated ? _currentUser.UserId : null
        });
        await _db.SaveChangesAsync(ct);
    }

    public async Task<PublicReviewsResponse> GetPublicAsync(int limit = 12, CancellationToken ct = default)
    {
        limit = Math.Clamp(limit, 1, MaxPublicLimit);
        var approved = _db.Reviews.AsNoTracking().Where(r => r.IsApproved);

        var byRating = await approved
            .GroupBy(r => r.Rating)
            .Select(g => new { Rating = g.Key, Count = g.Count() })
            .ToListAsync(ct);
        var ratingCounts = Enumerable.Range(1, 5)
            .Select(star => byRating.FirstOrDefault(x => x.Rating == star)?.Count ?? 0)
            .ToArray();
        var count = ratingCounts.Sum();
        var average = count == 0 ? 0 : byRating.Sum(x => x.Rating * x.Count) / (double)count;

        var reviews = await approved
            .OrderByDescending(r => r.ApprovedAt ?? r.CreatedAt)
            .Take(limit)
            .Select(r => new PublicReviewDto(r.Id, r.Name, r.Role, r.Rating, r.Comment, r.CreatedAt))
            .ToListAsync(ct);

        return new PublicReviewsResponse(Math.Round(average, 1), count, ratingCounts, reviews);
    }

    public async Task<bool> CanModerateAsync(CancellationToken ct = default)
    {
        var email = await CurrentUserEmailAsync(ct);
        return email is not null && _moderators.IsModerator(email);
    }

    public async Task<IReadOnlyList<ModerationReviewDto>> ListForModerationAsync(CancellationToken ct = default)
    {
        await EnsureModeratorAsync(ct);
        return await _db.Reviews.AsNoTracking()
            .OrderBy(r => r.IsApproved)
            .ThenByDescending(r => r.CreatedAt)
            .Select(r => ToModerationDto(r))
            .ToListAsync(ct);
    }

    public async Task<ModerationReviewDto> SetApprovalAsync(Guid id, bool approved, CancellationToken ct = default)
    {
        await EnsureModeratorAsync(ct);
        var review = await _db.Reviews.FirstOrDefaultAsync(r => r.Id == id, ct)
            ?? throw new NotFoundException(nameof(Review), id);

        review.IsApproved = approved;
        review.ApprovedAt = approved ? DateTime.UtcNow : null;
        review.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return ToModerationDto(review);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        await EnsureModeratorAsync(ct);
        var review = await _db.Reviews.FirstOrDefaultAsync(r => r.Id == id, ct)
            ?? throw new NotFoundException(nameof(Review), id);
        _db.Reviews.Remove(review);
        await _db.SaveChangesAsync(ct);
    }

    private async Task EnsureModeratorAsync(CancellationToken ct)
    {
        var email = await CurrentUserEmailAsync(ct)
            ?? throw new UnauthorizedException("Sign in to moderate reviews.");
        if (!_moderators.IsModerator(email))
            throw new ForbiddenException("Only site moderators can manage reviews.");
    }

    private async Task<string?> CurrentUserEmailAsync(CancellationToken ct)
    {
        if (_currentUser.UserId is not { } userId) return null;
        return await _db.Users.AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => u.Email)
            .FirstOrDefaultAsync(ct);
    }

    private static ModerationReviewDto ToModerationDto(Review r) =>
        new(r.Id, r.Name, r.Role, r.Rating, r.Comment, r.IsApproved, r.CreatedAt, r.ApprovedAt);
}
