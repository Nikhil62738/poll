import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('voteai_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('voteai_token');
      localStorage.removeItem('voteai_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const pollsAPI = {
  getAll: () => api.get('/polls'),
  getById: (id) => api.get(`/polls/${id}`),
  create: (data) => api.post('/polls/create', data),
  vote: (id, optionIndex) => api.post(`/polls/vote/${id}`, { optionIndex }),
};

export const adminAPI = {
  getPolls: () => api.get('/admin/polls'),
  deletePoll: (id) => api.delete(`/admin/polls/${id}`),
  getStats: () => api.get('/admin/stats'),
  getUsers: () => api.get('/admin/users'),
};

export default api;
