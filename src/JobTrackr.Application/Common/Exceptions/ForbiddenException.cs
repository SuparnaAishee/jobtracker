namespace JobTrackr.Application.Common.Exceptions;

/// <summary>The caller is signed in but not allowed to do this. Maps to HTTP 403.</summary>
public class ForbiddenException : Exception
{
    public ForbiddenException(string message) : base(message) { }
}
