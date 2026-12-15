using FluentAssertions;
using JobTrackr.Application.Common.Exceptions;
using JobTrackr.Application.Common.Interfaces;
using JobTrackr.Application.Reviews.Dtos;
using JobTrackr.Application.Reviews.Services;
using JobTrackr.Application.Reviews.Validators;
using JobTrackr.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Moq;

namespace JobTrackr.UnitTests.Services;

public class ReviewServiceTests
{
    private const string ModeratorEmail = "owner@example.com";

    private static (TestDbContext db, ReviewService service, Guid userId) Build(string? signedInEmail = null)
    {
        var options = new DbContextOptionsBuilder<TestDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        var db = new TestDbContext(options);

        var userId = Guid.NewGuid();
        var currentUser = new Mock<ICurrentUserService>();
        if (signedInEmail is not null)
        {
            db.Users.Add(new User { Id = userId, Email = signedInEmail, DisplayName = "Test", PasswordHash = "x" });
            db.SaveChanges();
            currentUser.SetupGet(x => x.UserId).Returns(userId);
            currentUser.SetupGet(x => x.IsAuthenticated).Returns(true);
        }

        var moderators = new Mock<IReviewModerators>();
        moderators.Setup(m => m.IsModerator(It.IsAny<string>()))
            .Returns((string e) => string.Equals(e, ModeratorEmail, StringComparison.OrdinalIgnoreCase));

        var service = new ReviewService(db, currentUser.Object, moderators.Object, new SubmitReviewValidator());
        return (db, service, userId);
    }

    private static SubmitReviewRequest Valid(int rating = 5) =>
        new("Ada Lovelace", "Backend engineer", rating, "The fit check told me exactly what to fix before applying.");

    [Fact]
    public async Task SubmitAsync_ValidReview_IsStoredButNotPublic()
    {
        var (db, service, _) = Build();

        await service.SubmitAsync(Valid());

        var stored = await db.Reviews.SingleAsync();
        stored.IsApproved.Should().BeFalse();
        stored.UserId.Should().BeNull();
        (await service.GetPublicAsync()).Count.Should().Be(0);
    }

    [Fact]
    public async Task SubmitAsync_SignedIn_LinksReviewToUser()
    {
        var (db, service, userId) = Build("someone@example.com");

        await service.SubmitAsync(Valid());

        (await db.Reviews.SingleAsync()).UserId.Should().Be(userId);
    }

    [Fact]
    public async Task SubmitAsync_HoneypotFilled_IsSilentlyDiscarded()
    {
        var (db, service, _) = Build();

        await service.SubmitAsync(Valid() with { Website = "http://spam.example" });

        (await db.Reviews.CountAsync()).Should().Be(0);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(6)]
    public async Task SubmitAsync_RatingOutOfRange_ThrowsValidationException(int rating)
    {
        var (_, service, _) = Build();

        var act = () => service.SubmitAsync(Valid(rating));

        await act.Should().ThrowAsync<ValidationException>();
    }

    [Fact]
    public async Task SubmitAsync_ShortComment_ThrowsValidationException()
    {
        var (_, service, _) = Build();

        var act = () => service.SubmitAsync(Valid() with { Comment = "Great app" });

        await act.Should().ThrowAsync<ValidationException>();
    }

    [Fact]
    public async Task GetPublicAsync_ReturnsOnlyApproved_WithAverage()
    {
        var (db, service, _) = Build();
        db.Reviews.AddRange(
            new Review { Name = "A", Rating = 5, Comment = new string('a', 30), IsApproved = true, ApprovedAt = DateTime.UtcNow },
            new Review { Name = "B", Rating = 4, Comment = new string('b', 30), IsApproved = true, ApprovedAt = DateTime.UtcNow },
            new Review { Name = "C", Rating = 1, Comment = new string('c', 30), IsApproved = false });
        await db.SaveChangesAsync();

        var result = await service.GetPublicAsync();

        result.Count.Should().Be(2);
        result.AverageRating.Should().Be(4.5);
        result.RatingCounts.Should().Equal(0, 0, 0, 1, 1);
        result.Reviews.Select(r => r.Name).Should().BeEquivalentTo(new[] { "A", "B" });
    }

    [Fact]
    public async Task ListForModerationAsync_NotModerator_ThrowsForbidden()
    {
        var (_, service, _) = Build("someone@example.com");

        var act = () => service.ListForModerationAsync();

        await act.Should().ThrowAsync<ForbiddenException>();
    }

    [Fact]
    public async Task ListForModerationAsync_Anonymous_ThrowsUnauthorized()
    {
        var (_, service, _) = Build();

        var act = () => service.ListForModerationAsync();

        await act.Should().ThrowAsync<UnauthorizedException>();
    }

    [Fact]
    public async Task SetApprovalAsync_Moderator_PublishesThenHides()
    {
        var (db, service, _) = Build(ModeratorEmail);
        await service.SubmitAsync(Valid());
        var id = (await db.Reviews.SingleAsync()).Id;

        var approved = await service.SetApprovalAsync(id, true);
        approved.IsApproved.Should().BeTrue();
        approved.ApprovedAt.Should().NotBeNull();
        (await service.GetPublicAsync()).Count.Should().Be(1);

        var hidden = await service.SetApprovalAsync(id, false);
        hidden.IsApproved.Should().BeFalse();
        (await service.GetPublicAsync()).Count.Should().Be(0);
    }

    [Fact]
    public async Task CanModerateAsync_ReflectsConfiguredEmails()
    {
        (await Build(ModeratorEmail).service.CanModerateAsync()).Should().BeTrue();
        (await Build("someone@example.com").service.CanModerateAsync()).Should().BeFalse();
        (await Build().service.CanModerateAsync()).Should().BeFalse();
    }
}
