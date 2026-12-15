using JobTrackr.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace JobTrackr.Infrastructure.Persistence.Configurations;

public class ReviewConfiguration : IEntityTypeConfiguration<Review>
{
    public void Configure(EntityTypeBuilder<Review> builder)
    {
        builder.ToTable("reviews", t =>
            t.HasCheckConstraint("CK_reviews_rating", "\"Rating\" BETWEEN 1 AND 5"));
        builder.HasKey(r => r.Id);

        builder.Property(r => r.Name).HasMaxLength(80).IsRequired();
        builder.Property(r => r.Role).HasMaxLength(120);
        builder.Property(r => r.Comment).HasMaxLength(1000).IsRequired();

        // Keep a review if its author deletes their account; just drop the link.
        builder.HasOne(r => r.User)
            .WithMany()
            .HasForeignKey(r => r.UserId)
            .OnDelete(DeleteBehavior.SetNull);

        // The public list filters on approval and sorts by recency.
        builder.HasIndex(r => new { r.IsApproved, r.CreatedAt });
    }
}
