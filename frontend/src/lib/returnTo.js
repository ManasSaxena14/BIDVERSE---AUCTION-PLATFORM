/** Where a guest was heading before sign-in, as a full in-app path. */
export const returnPath = (location, fallback = '/') => {
  const from = location.state?.from;
  if (!from?.pathname || from.pathname === '/login' || from.pathname === '/signup') return fallback;
  return `${from.pathname}${from.search || ''}${from.hash || ''}`;
};
