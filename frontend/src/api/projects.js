import api from './axios';

export const projectsApi = {
  list: () => api.get('/projects').then((res) => res.data.data),
  get: (id) => api.get(`/projects/${id}`).then((res) => res.data.data),
  create: (payload) => api.post('/projects', payload).then((res) => res.data.data),
  update: (id, payload) => api.put(`/projects/${id}`, payload).then((res) => res.data.data),
  remove: (id) => api.delete(`/projects/${id}`),
  invite: (id, payload) => api.post(`/projects/${id}/invite`, payload).then((res) => res.data.data),
  removeMember: (id, userId) => api.delete(`/projects/${id}/members/${userId}`).then((res) => res.data.data),
};