import api from './api';

/**
 * The API exposes users with both `id` and `_id`, but older cached sessions and
 * some payloads only have `_id`. The UI compares against `user.id` in many
 * places, so make sure it is always present.
 */
const withId = (user) => (user ? { ...user, id: user.id || user._id, _id: user._id || user.id } : user);
const normalizeAuth = (data) => (data?.user ? { ...data, user: withId(data.user) } : data);

export const authService = {

  signup: async (userData) => {
    const data = normalizeAuth((await api.post('/auth/signup', userData)).data);
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    }
    return data;
  },

  login: async (credentials) => {
    const data = normalizeAuth((await api.post('/auth/login', credentials)).data);
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    }
    return data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getMe: async () => {
    const data = normalizeAuth((await api.get('/auth/me')).data);
    if (data.user) localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  },

  getCurrentUser: () => {
    try {
      const user = localStorage.getItem('user');
      return user ? withId(JSON.parse(user)) : null;
    } catch {
      return null; // corrupted storage should not brick the app
    }
  },

  updateMe: async (userData) => {
    const data = normalizeAuth((await api.put('/auth/me', userData)).data);
    if (data.user) localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  },

  changePassword: async (passwords) => {
    const response = await api.put('/auth/password', passwords);
    return response.data;
  },

  getNotifications: async () => {
    const response = await api.get('/auth/notifications');
    return response.data;
  }
};

export const itemService = {

  getItems: async (params = {}) => {
    const response = await api.get('/items', { params });
    return response.data;
  },

  getCategories: async () => {
    const response = await api.get('/items/categories');
    return response.data;
  },

  getItemById: async (id) => {
    const response = await api.get(`/items/${id}`);
    return response.data;
  },

  createItem: async (itemData) => {
    const response = await api.post('/items', itemData);
    return response.data;
  },

  updateItem: async (id, itemData) => {
    const response = await api.put(`/items/${id}`, itemData);
    return response.data;
  },

  deleteItem: async (id) => {
    const response = await api.delete(`/items/${id}`);
    return response.data;
  }
};

export const bidService = {

  getBids: async (params = {}) => {
    const response = await api.get('/bids', { params });
    return response.data;
  },

  getLeaderboard: async (params = {}) => {
    const response = await api.get('/bids/leaderboard', { params });
    return response.data;
  },

  createBid: async (bidData) => {
    const response = await api.post('/bids', bidData);
    return response.data;
  },

  deleteBid: async (id) => {
    const response = await api.delete(`/bids/${id}`);
    return response.data;
  }
};

export const reviewService = {
  createReview: async (reviewData) => {
    const response = await api.post('/reviews', reviewData);
    return response.data;
  },

  getReviewsByAuction: async (auctionId) => {
    const response = await api.get(`/reviews/auction/${auctionId}`);
    return response.data;
  },

  deleteReview: async (id) => {
    const response = await api.delete(`/reviews/${id}`);
    return response.data;
  }
};

export const adminService = {
  getStats: async () => {
    const response = await api.get('/superadmin/stats');
    return response.data;
  },

  getActivities: async (limit = 20) => {
    const response = await api.get('/superadmin/activities', { params: { limit } });
    return response.data;
  },

  getAllUsers: async (params = {}) => {
    const response = await api.get('/superadmin/users', { params });
    return response.data;
  },

  updateUserRole: async (id, role) => {
    const response = await api.put(`/superadmin/users/${id}/role`, { role });
    return response.data;
  },

  toggleUserStatus: async (id) => {
    const response = await api.put(`/superadmin/users/${id}/status`);
    return response.data;
  },

  deleteUser: async (id) => {
    const response = await api.delete(`/superadmin/users/${id}`);
    return response.data;
  },

  forceDeleteItem: async (id) => {
    const response = await api.delete(`/superadmin/items/${id}`);
    return response.data;
  },

  forceDeleteBid: async (id) => {
    const response = await api.delete(`/superadmin/bids/${id}`);
    return response.data;
  }
};

export const commissionService = {
  getCommissions: async (params = {}) => {
    const response = await api.get('/commissions', { params });
    return response.data;
  },

  updateStatus: async (id, status) => {
    const response = await api.put(`/commissions/${id}/status`, { status });
    return response.data;
  }
};

export const chatService = {
  send: async (message, conversation) => {
    const response = await api.post('/chat', { message, conversation }, { timeout: 30000 });
    return response.data;
  }
};
