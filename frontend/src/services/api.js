import axios from 'axios';
import { isAwake, requestSettled, requestStarted } from '../lib/serverStatus';

/**
 * Enterprise API Gateway Configuration
 * Defines institutional base URLs and global interceptors for secure resource allocation.
 */
const RAW_API_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.MODE === 'production' ? 'https://bidverse-auction-platform.onrender.com/api' : '/api');

// Accept the API host with or without its /api suffix, so a dashboard value of
// "https://…onrender.com" works as well as "https://…onrender.com/api".
const TRIMMED = RAW_API_URL.replace(/\/+$/, '');
const API_URL = /\/api$/.test(TRIMMED) ? TRIMMED : `${TRIMMED}/api`;

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // A sleeping free Render instance can take ~60 s to wake; GETs are retried below.
  timeout: 30000,
});

/**
 * Secure Request Interceptor
 * Injects institutional authentication tokens and logs outgoing protocols.
 */
api.interceptors.request.use(
  (config) => {
    if (import.meta.env.DEV) {
      console.info(`[API] Protocol Initiated: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    }
    // Count each request once, even when it is retried.
    if (!config.__tracked) {
      config.__tracked = true;
      requestStarted();
    }
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('[API] Request Protocol Error:', error);
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Handles institutional status codes and manages authentication session lifecycle.
 */
api.interceptors.response.use(
  (response) => {
    requestSettled(true);
    return response;
  },
  async (error) => {
    const { response, config } = error;

    // Reads are safe to repeat: retry twice when the server is unreachable or
    // still waking up (502/503/504 from Render's proxy), backing off each time.
    const waking = !axios.isCancel(error) && (!response || [502, 503, 504].includes(response.status));
    if (config && config.method === 'get' && waking && (config.__retries || 0) < 2) {
      config.__retries = (config.__retries || 0) + 1;
      await new Promise((resolve) => setTimeout(resolve, 2000 * config.__retries));
      return api(config);
    }
    // Sign-in, bids and other writes: a 502/503/504 from Render's proxy while
    // the backend is starting means the request never reached the app, so it
    // is safe to send again once more time has passed.
    const gateway = response && [502, 503, 504].includes(response.status);
    if (config && config.method !== 'get' && gateway && !isAwake() && (config.__retries || 0) < 3) {
      config.__retries = (config.__retries || 0) + 1;
      await new Promise((resolve) => setTimeout(resolve, 3000 * config.__retries));
      return api(config);
    }

    // Any other reply came from the backend itself, so it is awake.
    // A cancelled request says nothing either way.
    if (config?.__tracked) requestSettled(axios.isCancel(error) ? null : Boolean(response) && !waking);

    // Only an *existing* session that the server rejects counts as "expired".
    // A failed login attempt (wrong password) is also a 401 but has no token,
    // and must show its error instead of reloading the page.
    if (response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login?expired=true';
      }
    }

    if (import.meta.env.DEV) {
      console.error(`[API] Response Protocol Error: ${response?.status} | ${response?.data?.message || error.message}`);
    }

    return Promise.reject(error);
  }
);

export default api;
