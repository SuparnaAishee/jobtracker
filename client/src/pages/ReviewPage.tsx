import { ReviewForm } from '../components/landing/Reviews';
import { AuthShell } from './LoginPage';

/** Standalone page for leaving a review. Shareable as /review. */
export function ReviewPage() {
  return (
    <AuthShell
      title="Leave a review"
      subtitle="How did JobTrackr work for you? Your name and role appear with your review. No email needed."
    >
      <ReviewForm />
    </AuthShell>
  );
}
