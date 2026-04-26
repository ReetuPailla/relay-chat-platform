import api from './axiosClient'

export const authApi = {
  register: (data) => api.post('/api/auth/register', data),
  login:    (data) => api.post('/api/auth/login', data),
}

export const userApi = {
  me:     ()      => api.get('/api/users/me'),
  search: (q)     => api.get('/api/users/search', { params: { q } }),
}
