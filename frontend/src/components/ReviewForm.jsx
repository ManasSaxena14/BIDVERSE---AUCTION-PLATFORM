import { useState } from 'react';
import { Star, Loader2 } from 'lucide-react';

const ReviewForm = ({ onSubmit, loading = false }) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0 || !feedback.trim()) return;
    const saved = await onSubmit({ rating, feedback: feedback.trim() });
    if (saved !== false) {
      setRating(0);
      setFeedback('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <fieldset>
        <legend className="label">Your rating</legend>
        <div className="flex items-center gap-0.5" onMouseLeave={() => setHoverRating(0)}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              aria-label={`${star} star${star > 1 ? 's' : ''}`}
              aria-pressed={rating === star}
              className="btn btn-ghost h-9 w-9 px-0"
            >
              <Star className={`h-5 w-5 ${star <= (hoverRating || rating) ? 'fill-champagne text-champagne' : 'text-bone-4'}`} strokeWidth={1.6} />
            </button>
          ))}
          {rating > 0 && <span className="num ml-2 text-sm text-bone-2">{rating} of 5</span>}
        </div>
      </fieldset>

      <div>
        <label htmlFor="review-feedback" className="label">What was it like?</label>
        <textarea
          id="review-feedback"
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="The lot arrived as described and the seller replied within a day."
          rows={3}
          className="field resize-none"
        />
      </div>

      <button type="submit" disabled={loading || rating === 0 || !feedback.trim()} className="btn btn-secondary" id="submit-review-btn">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Post review'}
      </button>
    </form>
  );
};

export default ReviewForm;
