import { createContext, useContext, useCallback, useMemo } from 'react';
import { reviewService } from '../services';

const ReviewContext = createContext();

export const useReviews = () => {
  const context = useContext(ReviewContext);
  if (!context) {
    throw new Error('useReviews must be used within ReviewProvider');
  }
  return context;
};

/** Thin, stable wrappers around the review API; pages own their review lists. */
export const ReviewProvider = ({ children }) => {
  const createReview = useCallback((reviewData) => reviewService.createReview(reviewData), []);
  const getReviewsByAuction = useCallback((auctionId) => reviewService.getReviewsByAuction(auctionId), []);
  const deleteReview = useCallback((id) => reviewService.deleteReview(id), []);

  const value = useMemo(
    () => ({ createReview, getReviewsByAuction, deleteReview }),
    [createReview, getReviewsByAuction, deleteReview],
  );

  return <ReviewContext.Provider value={value}>{children}</ReviewContext.Provider>;
};
