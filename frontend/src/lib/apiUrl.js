const RAW_API_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.MODE === 'production' ? 'https://bidverse-auction-platform.onrender.com/api' : '/api');

// Accept the API host with or without its /api suffix, so a dashboard value of
// "https://…onrender.com" works as well as "https://…onrender.com/api".
const TRIMMED = RAW_API_URL.replace(/\/+$/, '');
export const API_URL = /\/api$/.test(TRIMMED) ? TRIMMED : `${TRIMMED}/api`;
