namespace JobTrackr.Application.Common.Interfaces;

/// <summary>Decides who may approve, hide and delete reviews.</summary>
public interface IReviewModerators
{
    bool IsModerator(string email);
}
