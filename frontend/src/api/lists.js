import api from './axios';

export const listsApi = {
  listForBoard: (boardId) => api.get(`/boards/${boardId}/lists`).then((res) => res.data.data),
  create: (boardId, payload) =>
    api.post(`/boards/${boardId}/lists`, payload).then((res) => res.data.data),
  update: (id, payload) => api.put(`/lists/${id}`, payload).then((res) => res.data.data),
  reorder: (id, position) =>
    api.put(`/lists/${id}/reorder`, { position }).then((res) => res.data.data),
  remove: (id) => api.delete(`/lists/${id}`),
};