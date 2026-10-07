import { createContext, useState, useContext, useCallback, useMemo, useRef } from 'react';
import { itemService } from '../services';

const ItemContext = createContext();

export const useItems = () => {
  const context = useContext(ItemContext);
  if (!context) {
    throw new Error('useItems must be used within ItemProvider');
  }
  return context;
};

const messageOf = (err, fallback) => err.response?.data?.message || fallback;

/**
 * Shared auction list. Functions are memoized so pages can list them as effect
 * dependencies, mutations use functional updates (no stale closures), and only
 * the most recent list request may write state — a slow response from a page
 * you already left can never overwrite the page you are on.
 */
export const ItemProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [mutating, setMutating] = useState(false);
  const [error, setError] = useState(null);
  const latestRequest = useRef(0);

  const fetchItems = useCallback(async (params = {}) => {
    const requestId = ++latestRequest.current;
    setFetching(true);
    setError(null);
    try {
      const response = await itemService.getItems(params);
      if (requestId === latestRequest.current) setItems(response.items || []);
      return response;
    } catch (err) {
      if (requestId === latestRequest.current) setError(messageOf(err, 'Failed to fetch items'));
      throw err;
    } finally {
      if (requestId === latestRequest.current) setFetching(false);
    }
  }, []);

  // Detail pages manage their own loading state, so this leaves the shared flags alone.
  const fetchItemById = useCallback((id) => itemService.getItemById(id), []);

  const mutate = useCallback(async (action, fallback) => {
    setMutating(true);
    setError(null);
    try {
      return await action();
    } catch (err) {
      setError(messageOf(err, fallback));
      throw err;
    } finally {
      setMutating(false);
    }
  }, []);

  const createItem = useCallback(
    (itemData) =>
      mutate(async () => {
        const response = await itemService.createItem(itemData);
        setItems((prev) => [response.item, ...prev]);
        return response;
      }, 'Failed to create item'),
    [mutate],
  );

  const updateItem = useCallback(
    (id, itemData) =>
      mutate(async () => {
        const response = await itemService.updateItem(id, itemData);
        setItems((prev) => prev.map((item) => (item._id === id ? { ...item, ...response.item } : item)));
        return response;
      }, 'Failed to update item'),
    [mutate],
  );

  const deleteItem = useCallback(
    (id) =>
      mutate(async () => {
        const response = await itemService.deleteItem(id);
        setItems((prev) => prev.filter((item) => item._id !== id));
        return response;
      }, 'Failed to delete item'),
    [mutate],
  );

  const value = useMemo(
    () => ({
      items,
      loading: fetching || mutating,
      error,
      fetchItems,
      fetchItemById,
      createItem,
      updateItem,
      deleteItem,
    }),
    [items, fetching, mutating, error, fetchItems, fetchItemById, createItem, updateItem, deleteItem],
  );

  return <ItemContext.Provider value={value}>{children}</ItemContext.Provider>;
};
