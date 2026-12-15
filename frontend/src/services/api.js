import axios from 'axios';
import { API_URL } from '../lib/apiUrl';
import { isAwake, requestRetrying, requestSettled, requestStarted, waitUntilAwake } from '../lib/serverStatus';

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
  async (config) => {
    if (import.meta.env.DEV) {
      console.info(`[API] Protocol Initiated: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    }
    // Count each request once, even when it is retried.
    if (!config.__tracked) {
      config.__tracked = true;
      requestStarted();
    }
    // Sign-ins, bids and other writes are never repeated, because a lost reply
    // could mean they already went through. So make sure the backend is up
    // before sending one; if it isn't, the request fails and says so.
    if (config.method !== 'get' && !isAwake()) await waitUntilAwake();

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
      requestRetrying();
      config.__retries = (config.__retries || 0) + 1;
      await new Promise((resolve) => setTimeout(resolve, 2000 * config.__retries));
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
