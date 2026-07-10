import api from './axios';

export const commentsApi = {
  listForCard: (cardId) => api.get(`/cards/${cardId}/comments`).then((res) => res.data.data),
  create: (cardId, body) =>
    api.post(`/cards/${cardId}/comments`, { body }).then((res) => res.data.data),
  update: (id, body) => api.put(`/comments/${id}`, { body }).then((res) => res.data.data),
  remove: (id) => api.delete(`/comments/${id}`),
};