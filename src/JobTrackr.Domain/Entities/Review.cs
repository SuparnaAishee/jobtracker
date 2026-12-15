using JobTrackr.Domain.Common;

namespace JobTrackr.Domain.Entities;

/// <summary>
/// A visitor's review of JobTrackr. Reviews stay hidden until a moderator
/// approves them, so nothing is shown publicly without a human check.
/// </summary>
public class Review : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string? Role { get; set; }
    public int Rating { get; set; }
    public string Comment { get; set; } = string.Empty;

    public bool IsApproved { get; set; }
    public DateTime? ApprovedAt { get; set; }

    /// <summary>Set when the reviewer was signed in; null for anonymous reviews.</summary>
    public Guid? UserId { get; set; }
    public User? User { get; set; }
}
