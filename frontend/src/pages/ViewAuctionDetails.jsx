import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { format } from 'date-fns';
import { ChevronLeft, Pencil, Star, Trash2, PackageX, RefreshCw, ExternalLink } from 'lucide-react';
import { useItems } from '../context/ItemContext';
import { useReviews } from '../context/ReviewContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AuctionTimer from '../components/AuctionTimer';
import BidList from '../components/BidList';
import PriceHistory from '../components/PriceHistory';
import ReviewForm from '../components/ReviewForm';
import SafeImage from '../components/SafeImage';
import StatusChip from '../components/ui/StatusChip';
import EmptyState from '../components/ui/EmptyState';
import Avatar from '../components/ui/Avatar';
import { money, changeFromOpen } from '../lib/format';

const Stars = ({ value, size = 'h-3.5 w-3.5' }) => (
  <span className="flex gap-0.5" aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((s) => (
      <Star key={s} className={`${size} ${s <= Math.round(value) ? 'fill-champagne text-champagne' : 'text-bone-4'}`} strokeWidth={1.6} />
    ))}
  </span>
);

const ViewAuctionDetails = () => {
  const { id } = useParams();
  const { fetchItemById } = useItems();
  const { createReview, getReviewsByAuction, deleteReview } = useReviews();
  const { user } = useAuth();
  const { addToast } = useToast();
  const [item, setItem] = useState(null);
  const [itemBids, setItemBids] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);

  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      try {
        if (!silent) setLoading(true);
        const [itemRes, reviewRes] = await Promise.all([
          fetchItemById(id),
          getReviewsByAuction(id).catch(() => ({ reviews: [] })),
        ]);
        setItem(itemRes.item);
        setItemBids(itemRes.bids || []);
        setReviews(reviewRes.reviews || []);
      } catch (err) {
        if (!silent) {
          setMissing([400, 404].includes(err.response?.status));
          setItem(null);
        }
        addToast("This auction couldn't be loaded", 'error');
      } finally {
        setLoading(false);
      }
    },
    [id, fetchItemById, getReviewsByAuction, addToast],
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Resolves true on success so the form only clears when the review was saved.
  const handleReview = async (reviewData) => {
    setReviewLoading(true);
    try {
      await createReview({ ...reviewData, auctionId: id });
      addToast('Review posted', 'success');
      await loadData({ silent: true });
      return true;
    } catch (err) {
      addToast(err.response?.data?.message || "Your review wasn't posted. Try again.", 'error');
      return false;
    } finally {
      setReviewLoading(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await deleteReview(reviewId);
      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
      addToast('Review deleted', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || "The review wasn't deleted. Try again.", 'error');
    }
  };

  const isActive = item?.status === 'active' && new Date(item?.endDate) > new Date();
  const isOwner = Boolean(user && item?.createdBy?._id === user.id);
  const avgRating = reviews.length > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null;

  // Mirrors the API's rules so the form is only offered when it can succeed.
  const participated = Boolean(user && itemBids.some((b) => b.user?._id === user.id));
  const alreadyReviewed = Boolean(user && reviews.some((r) => r.reviewerId?._id === user.id));
  const canReview = user?.role === 'bidder' && !isOwner && !isActive && participated && !alreadyReviewed;
  const reviewHint = !user
    ? null
    : isActive
      ? 'Reviews open once this auction closes.'
      : alreadyReviewed
        ? "You've reviewed this auction."
        : !participated && !isOwner
          ? 'Only bidders who took part in this auction can review it.'
          : null;

  if (loading) {
    return (
      <div className="page wrap" aria-busy="true">
        <div className="skeleton h-24 w-full max-w-2xl" />
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_2fr]">
          <div className="skeleton h-64" />
          <div className="skeleton h-96" />
        </div>
      </div>
    );
  }

  if (!item && !missing) {
    return (
      <div className="page wrap">
        <EmptyState tone="error" icon={RefreshCw} title="This auction didn't load" body="The auction server can't be reached right now. Check your connection, or come back a little later." action={<button onClick={() => loadData()} className="btn btn-secondary">Try again</button>} />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="page wrap">
        <EmptyState icon={PackageX} title="Auction not found" body="It may have been deleted, or the link is wrong." action={<Link to="/my-auctions" className="btn btn-secondary">Your listings</Link>} />
      </div>
    );
  }

  const current = item.currentBid || item.startingPrice || 0;
  const change = changeFromOpen(item);

  return (
    <div className="page" id="view-auction-page">
      <div className="wrap">
        <Link to={isOwner ? '/my-auctions' : `/items/${item._id}`} className="inline-flex items-center gap-1 text-[13px] text-bone-3 hover:text-bone">
          <ChevronLeft className="h-3.5 w-3.5" /> {isOwner ? 'Your listings' : 'Back to lot'}
        </Link>

        <header className="mt-6 flex flex-col gap-6 border-b border-line pb-8 md:flex-row md:items-end md:justify-between">
          <div className="flex items-start gap-5">
            <div className="media h-20 w-[106px] shrink-0 rounded-md">
              <SafeImage src={item.image} alt="" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <StatusChip item={item} />
                <span className="chip chip-neutral">{item.category}</span>
              </div>
              <h1 className="display mt-2.5 text-[34px] sm:text-[40px]">{item.title}</h1>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link to={`/items/${item._id}`} className="btn btn-secondary"><ExternalLink className="h-4 w-4" /> Public page</Link>
            {isOwner && <Link to={`/update-item/${item._id}`} className="btn btn-secondary"><Pencil className="h-4 w-4" /> Edit</Link>}
          </div>
        </header>

        <dl className="grid grid-cols-2 gap-px border-b border-line bg-line md:grid-cols-4">
          {[
            ['Current bid', <span key="c" className="text-champagne-hi">{money(current)}</span>],
            ['Opening price', money(item.startingPrice)],
            ['Bids', itemBids.length],
            [isActive ? 'Closes in' : 'Closed', isActive ? <AuctionTimer key="t" endDate={item.endDate} className="!text-[22px]" /> : format(new Date(item.endDate), 'd MMM yyyy')],
          ].map(([label, value]) => (
            <div key={label} className="bg-ink-950 py-6 pr-6 odd:pl-0 even:pl-6 md:pl-6 md:first:pl-0">
              <dt className="stat-label">{label}</dt>
              <dd className="stat-value">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-12 grid gap-14 lg:grid-cols-[1.4fr_1fr]">
          <div className="min-w-0 space-y-14">
            <section aria-labelledby="ph-heading">
              <div className="flex items-baseline justify-between">
                <h2 id="ph-heading" className="display text-3xl">Price history</h2>
                {change != null && <span className="chip chip-up num">+{change.toFixed(1)}% since opening</span>}
              </div>
              <div className="mt-6"><PriceHistory item={item} bids={itemBids} height={180} /></div>
            </section>

            <section aria-labelledby="bh-heading">
              <div className="flex items-baseline justify-between">
                <h2 id="bh-heading" className="display text-3xl">Bids</h2>
                <span className="num text-sm text-bone-3">{itemBids.length}</span>
              </div>
              <div className="mt-4 border-t border-line"><BidList bids={itemBids} highlightUserId={user?.id} /></div>
            </section>
          </div>

          <section aria-labelledby="rv-heading">
            <div className="flex items-baseline justify-between">
              <h2 id="rv-heading" className="display text-3xl">Reviews</h2>
              {avgRating != null && (
                <span className="flex items-center gap-2">
                  <Stars value={avgRating} />
                  <span className="num text-sm text-bone">{avgRating.toFixed(1)}</span>
                  <span className="text-xs text-bone-3">({reviews.length})</span>
                </span>
              )}
            </div>

            {reviews.length > 0 ? (
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {reviews.map((review) => (
                  <li key={review._id} className="py-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={review.reviewerId?.name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-bone">{review.reviewerId?.name || 'Bidder'}</p>
                        <Stars value={review.rating} size="h-3 w-3" />
                      </div>
                      {user && (review.reviewerId?._id === user.id || user.role === 'superadmin') && (
                        <button onClick={() => handleDeleteReview(review._id)} className="btn btn-ghost btn-icon text-bone-3 hover:!text-down" aria-label="Delete review" title="Delete review">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-bone-2">{review.feedback}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 border-t border-line pt-4 text-sm text-bone-3">No reviews yet.</p>
            )}

            {canReview && (
              <div className="panel mt-8 p-5">
                <h3 className="mb-4 text-sm font-semibold text-bone">Review this auction</h3>
                <ReviewForm onSubmit={handleReview} loading={reviewLoading} />
              </div>
            )}
            {!canReview && reviewHint && <p className="mt-6 text-xs text-bone-3">{reviewHint}</p>}
          </section>
        </div>
      </div>
    </div>
  );
};

export default ViewAuctionDetails;
