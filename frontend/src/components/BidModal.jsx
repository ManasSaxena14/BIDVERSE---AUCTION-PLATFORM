import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Loader2, AlertCircle } from 'lucide-react';
import { money, bidSteps } from '../lib/format';
import { UNREACHABLE } from '../lib/serverStatus';

/**
 * Bid confirmation sheet. Opens prefilled (from the lot page's bid ladder),
 * validates the minimum, and confirms in place before closing.
 */
const BidModal = ({ isOpen, onClose, item, currentBid, onPlaceBid, loading = false, onBidSuccess, initialAmount }) => {
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const inputRef = useRef(null);
  // Parent re-renders (e.g. the lot page polling) pass a new onClose each time;
  // keep it in a ref so they never reset what the bidder is typing.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const current = currentBid || item?.currentBid || item?.startingPrice || 0;
  const minBid = current + 1;
  const steps = bidSteps(current);

  useEffect(() => {
    if (!isOpen) return undefined;
    setAmount(initialAmount ? String(initialAmount) : '');
    setError('');
    setSuccess(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && onCloseRef.current();
    window.addEventListener('keydown', onKey);
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      clearTimeout(t);
    };
  }, [isOpen, initialAmount]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const numAmount = parseFloat(amount);
    if (Number.isNaN(numAmount) || numAmount < minBid) {
      setError(`Enter at least ${money(minBid)}.`);
      return;
    }
    try {
      await onPlaceBid({ item: item._id, amount: numAmount });
      setSuccess(true);
      onBidSuccess?.();
      setTimeout(() => {
        setSuccess(false);
        setAmount('');
        onClose();
      }, 1400);
    } catch (err) {
      setError(err.response?.data?.message || (err.response ? 'Your bid did not go through. Try again.' : UNREACHABLE));
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="bid-modal-title"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.15 } }}
            transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="popover max-h-[92vh] w-full max-w-md overflow-y-auto overscroll-contain rounded-b-none sm:rounded-xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line p-5">
              <div className="min-w-0">
                <p className="kicker">Place a bid</p>
                <h2 id="bid-modal-title" className="mt-1 truncate text-base font-semibold text-bone">{item?.title}</h2>
              </div>
              <button onClick={onClose} aria-label="Close" className="btn btn-ghost btn-icon -mr-2 -mt-1">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-bone-3">Current bid</span>
                <span className="price text-xl">{money(current)}</span>
              </div>

              <div>
                <label htmlFor="bid-amount-input" className="label">Your bid</label>
                <div className="relative">
                  <span className="field-affix num text-base">$</span>
                  <input
                    ref={inputRef}
                    type="number"
                    inputMode="decimal"
                    id="bid-amount-input"
                    value={amount}
                    onChange={(e) => { setAmount(e.target.value); setError(''); }}
                    placeholder={String(minBid)}
                    min={minBid}
                    step="1"
                    aria-invalid={Boolean(error)}
                    aria-describedby="bid-amount-hint"
                    className="field num h-14 pl-8 text-xl"
                  />
                </div>
                <p id="bid-amount-hint" className="hint">Minimum {money(minBid)}</p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {steps.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => { setAmount(String(current + s)); setError(''); }}
                    className="btn btn-secondary num text-[13px]"
                  >
                    +{money(s)}
                  </button>
                ))}
              </div>

              {error && (
                <p className="flex items-start gap-2 text-sm text-down" role="alert">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
                </p>
              )}

              <button type="submit" disabled={loading || success} className="btn btn-primary btn-lg w-full" id="submit-bid-button">
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : success ? (
                  <><Check className="h-5 w-5" /> You're leading</>
                ) : (
                  <>Bid {amount && Number(amount) >= minBid ? money(Number(amount)) : ''}</>
                )}
              </button>
              <p className="text-center text-xs text-bone-3">Bids are binding. You can withdraw while the lot is live.</p>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default BidModal;
