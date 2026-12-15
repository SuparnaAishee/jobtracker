using FluentValidation;
using JobTrackr.Application.Reviews.Dtos;

namespace JobTrackr.Application.Reviews.Validators;

public class SubmitReviewValidator : AbstractValidator<SubmitReviewRequest>
{
    public SubmitReviewValidator()
    {
        RuleFor(x => x.Name)
            .Must(n => !string.IsNullOrWhiteSpace(n)).WithMessage("Add your name.")
            .MaximumLength(80).WithMessage("Keep your name under 80 characters.");
        RuleFor(x => x.Role)
            .MaximumLength(120).WithMessage("Keep your role under 120 characters.");
        RuleFor(x => x.Rating)
            .InclusiveBetween(1, 5).WithMessage("Pick a rating from 1 to 5 stars.");
        RuleFor(x => x.Comment)
            .Must(c => (c ?? string.Empty).Trim().Length >= 20).WithMessage("Write at least 20 characters.")
            .MaximumLength(1000).WithMessage("Keep your review under 1,000 characters.");
    }
}
