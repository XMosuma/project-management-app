import api from './axios';

export const boardsApi = {
  listForProject: (projectId) =>
    api.get(`/projects/${projectId}/boards`).then((res) => res.data.data),
  get: (id) => api.get(`/boards/${id}`).then((res) => res.data.data),
  create: (projectId, payload) =>
    api.post(`/projects/${projectId}/boards`, payload).then((res) => res.data.data),
  update: (id, payload) => api.put(`/boards/${id}`, payload).then((res) => res.data.data),
  remove: (id) => api.delete(`/boards/${id}`),
};