import api from './axios';

export const cardsApi = {
  listForList: (listId) => api.get(`/lists/${listId}/cards`).then((res) => res.data.data),
  create: (listId, payload) =>
    api.post(`/lists/${listId}/cards`, payload).then((res) => res.data.data),
  update: (id, payload) => api.put(`/cards/${id}`, payload).then((res) => res.data.data),
  move: (id, { listId, position }) =>
    api.put(`/cards/${id}/move`, { list_id: listId, position }).then((res) => res.data.data),
  remove: (id) => api.delete(`/cards/${id}`),
};