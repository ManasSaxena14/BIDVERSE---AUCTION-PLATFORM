import { createContext, useState, useContext, useCallback, useMemo, useRef } from 'react';
import { bidService } from '../services';

const BidContext = createContext();

export const useBids = () => {
  const context = useContext(BidContext);
  if (!context) {
    throw new Error('useBids must be used within BidProvider');
  }
  return context;
};

const messageOf = (err, fallback) => err.response?.data?.message || fallback;

/** Bid history + bid actions. Same guarantees as ItemContext (memoized, race-safe). */
export const BidProvider = ({ children }) => {
  const [bids, setBids] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [mutating, setMutating] = useState(false);
  const [error, setError] = useState(null);
  const latestRequest = useRef(0);

  const fetchBids = useCallback(async (params = {}) => {
    const requestId = ++latestRequest.current;
    setFetching(true);
    setError(null);
    try {
      const response = await bidService.getBids({ limit: 1000, sort: 'recent', ...params });
      if (requestId === latestRequest.current) setBids(response.bids || []);
      return response;
    } catch (err) {
      if (requestId === latestRequest.current) setError(messageOf(err, 'Failed to fetch bids'));
      throw err;
    } finally {
      if (requestId === latestRequest.current) setFetching(false);
    }
  }, []);

  const createBid = useCallback(async (bidData) => {
    setMutating(true);
    setError(null);
    try {
      const response = await bidService.createBid(bidData);
      // One bid per user per item: replace in place when it already exists.
      setBids((prev) => [response.bid, ...prev.filter((b) => b._id !== response.bid._id)]);
      return response;
    } catch (err) {
      setError(messageOf(err, 'Failed to place bid'));
      throw err;
    } finally {
      setMutating(false);
    }
  }, []);

  const deleteBid = useCallback(async (id) => {
    setMutating(true);
    setError(null);
    try {
      const response = await bidService.deleteBid(id);
      setBids((prev) => prev.filter((bid) => bid._id !== id));
      return response;
    } catch (err) {
      setError(messageOf(err, 'Failed to withdraw bid'));
      throw err;
    } finally {
      setMutating(false);
    }
  }, []);

  const value = useMemo(
    () => ({ bids, loading: fetching || mutating, error, fetchBids, createBid, deleteBid }),
    [bids, fetching, mutating, error, fetchBids, createBid, deleteBid],
  );

  return <BidContext.Provider value={value}>{children}</BidContext.Provider>;
};
