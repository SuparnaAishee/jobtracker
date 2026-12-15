using JobTrackr.Application.Common.Interfaces;
using Microsoft.Extensions.Configuration;

namespace JobTrackr.Infrastructure.Services;

/// <summary>
/// Moderators are the accounts whose emails are listed, comma-separated, in
/// Reviews:AdminEmails (env var REVIEW_ADMIN_EMAILS). An empty list means
/// nobody can moderate, so reviews simply wait until one is configured.
/// </summary>
public class ReviewModerators : IReviewModerators
{
    private readonly HashSet<string> _emails;

    public ReviewModerators(IConfiguration configuration)
    {
        _emails = (configuration["Reviews:AdminEmails"] ?? string.Empty)
            .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .ToHashSet(StringComparer.OrdinalIgnoreCase);
    }

    public bool IsModerator(string email) =>
        !string.IsNullOrWhiteSpace(email) && _emails.Contains(email.Trim());
}
